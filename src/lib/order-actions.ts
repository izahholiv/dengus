"use server";

import { updateTag } from "next/cache";
import { CATALOG_TAG } from "@/lib/catalog";
import { isCpf, isUuid, onlyDigits, UFS, type CheckoutInput, type CheckoutResult } from "@/lib/checkout";
import { closePreference, createPreference } from "@/lib/mercado-pago";
import { getOrder, syncOrder } from "@/lib/orders";
import { origin } from "@/lib/origin";
import { CartError, quoteCart } from "@/lib/shipping";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const GENERIC = "Não conseguimos abrir o pagamento agora. Tente de novo em instantes.";
/** Só a mensagem: os detalhes de um erro do banco podem conter dados do cliente. */
const logError = (where: string, error: unknown) =>
  console.error(`[${where}]`, (error as { message?: string } | null)?.message ?? "erro desconhecido");

/** Só textos simples e curtos: a entrada vem do navegador e pode ter qualquer coisa. */
const clean = (value: unknown, max: number) =>
  typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";

/** Mensagens das exceções de criar_pedido(). */
function translate(message: string): string | null {
  if (message.startsWith("SEM_ESTOQUE:")) {
    return `Acabou de esgotar ou não há essa quantidade: ${message.slice("SEM_ESTOQUE:".length)}. Ajuste sua sacola.`;
  }
  switch (message) {
    case "CUPOM_INVALIDO":
      return "Esse cupom não é válido.";
    case "CUPOM_USADO":
      return "Esse cupom vale só na primeira compra, e já há uma compra com este CPF.";
    case "TOTAL_MUDOU":
      return "O preço ou o frete mudou. Digite o CEP de novo para atualizar os valores.";
    case "MUITOS_PENDENTES":
      return "Já há pedidos em aberto com este CPF. Conclua o pagamento ou espere a reserva vencer.";
    default:
      return null;
  }
}

export async function checkCoupon(rawCode: string): Promise<{ code: string; percent: number } | { error: string }> {
  const code = clean(rawCode, 20).toUpperCase();
  if (!code) return { error: "Digite o cupom." };
  const { data, error } = await createAdminClient()
    .from("cupons")
    .select("codigo, percentual")
    .eq("codigo", code)
    .eq("ativo", true)
    .maybeSingle<{ codigo: string; percentual: number }>();
  if (error) {
    logError("cupom", error);
    return { error: "Não conseguimos conferir o cupom agora." };
  }
  return data ? { code: data.codigo, percent: data.percentual } : { error: "Esse cupom não é válido." };
}

/** Cria o pedido, reserva as peças e devolve o link do Mercado Pago. */
export async function createOrder(input: CheckoutInput): Promise<CheckoutResult> {
  const name = clean(input?.name, 120);
  const email = clean(input?.email, 160).toLowerCase();
  const cpf = onlyDigits(clean(input?.cpf, 20));
  const phone = onlyDigits(clean(input?.phone, 25));
  const cep = onlyDigits(clean(input?.cep, 10));
  const street = clean(input?.street, 160);
  const number = clean(input?.number, 20);
  const district = clean(input?.district, 100);
  const city = clean(input?.city, 100);
  const state = clean(input?.state, 2).toUpperCase();

  if (!name.includes(" ")) return { error: "Informe nome e sobrenome." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Informe um e-mail válido." };
  if (!isCpf(cpf)) return { error: "Confira o CPF: ele não parece válido." };
  if (!/^\d{10,11}$/.test(phone)) return { error: "Informe o telefone com DDD." };
  if (cep.length !== 8) return { error: "Informe um CEP com 8 números." };
  if (!street || !number || !district || !city) return { error: "Complete o endereço de entrega." };
  if (!(UFS as readonly string[]).includes(state)) return { error: "Escolha o estado." };

  const db = createAdminClient();
  try {
    // A pessoa voltou e refez a compra: libera as peças reservadas pelo pedido anterior.
    if (isUuid(input.previousOrderId)) {
      await syncOrder(input.previousOrderId);
      const previous = await getOrder(input.previousOrderId);
      if (previous?.status === "pago") return { orderId: previous.id, paymentUrl: null };
      if (previous?.status === "aguardando") {
        const { error } = await db.rpc("cancelar_pedido", { p_pedido: previous.id });
        if (error) throw error;
        if (previous.mp_preferencia) {
          await closePreference(previous.mp_preferencia).catch((e) => logError("pagamento anterior", e));
        }
      }
    }

    const { options } = await quoteCart(cep, input.items);
    const shipping = options.find((o) => o.id === input.shippingId);
    if (!shipping) return { error: "Escolha uma opção de entrega." };

    const { data: auth } = await (await createClient()).auth.getUser();
    const { data, error } = await db
      .rpc("criar_pedido", {
        p_cliente: {
          usuario: auth.user?.id ?? null,
          nome: name,
          email,
          cpf,
          telefone: phone,
          cep,
          rua: street,
          numero_endereco: number,
          complemento: clean(input.complement, 100),
          bairro: district,
          cidade: city,
          uf: state,
          frete_servico: shipping.id,
          frete_nome: [shipping.company, shipping.name].filter(Boolean).join(" "),
          frete_prazo_dias: shipping.days,
          frete_centavos: shipping.priceCents,
        },
        p_itens: input.items.map((i) => ({ produto: i.slug, cor: i.color, tamanho: i.size, quantidade: i.quantity })),
        p_cupom: clean(input.coupon, 20).toUpperCase(),
        p_total_esperado: Math.trunc(Number(input.expectedTotalCents)) || 0,
      })
      .single<{ id: string; numero: number; total_centavos: number }>();
    if (error) {
      const friendly = translate(error.message);
      if (friendly) return { error: friendly };
      throw error;
    }

    try {
      const order = await getOrder(data.id);
      const preference = await createPreference({
        orderId: data.id,
        orderNumber: data.numero,
        totalCents: data.total_centavos,
        description: (order?.pedido_itens ?? []).map((i) => `${i.quantidade}x ${i.nome} ${i.cor_nome} ${i.tamanho}`).join(", "),
        payer: { name, email, cpf },
        origin: await origin(),
      });
      const saved = await db.from("pedidos").update({ mp_preferencia: preference.id, mp_link: preference.url }).eq("id", data.id);
      if (saved.error) throw saved.error;
      return { orderId: data.id, paymentUrl: preference.url };
    } catch (e) {
      // Sem link de pagamento não há compra: devolve as peças.
      await db.rpc("cancelar_pedido", { p_pedido: data.id });
      throw e;
    }
  } catch (error) {
    if (error instanceof CartError) return { error: error.message };
    logError("pedido", error);
    return { error: GENERIC };
  } finally {
    updateTag(CATALOG_TAG);
  }
}
