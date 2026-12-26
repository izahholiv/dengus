import "server-only";
import { isUuid } from "@/lib/checkout";
import { findPayments, refundPayment, type Payment } from "@/lib/mercado-pago";
import { createAdminClient } from "@/lib/supabase/admin";

export type OrderStatus =
  | "aguardando" | "pago" | "enviado" | "entregue" | "expirado" | "cancelado" | "estornar" | "estornado";

export type Order = {
  id: string;
  numero: number;
  status: OrderStatus;
  frete_nome: string;
  frete_prazo_dias: number;
  cupom: string | null;
  subtotal_centavos: number;
  desconto_centavos: number;
  frete_centavos: number;
  total_centavos: number;
  mp_preferencia: string | null;
  mp_link: string | null;
  codigo_rastreio: string | null;
  criado_em: string;
  pedido_itens: { nome: string; cor_nome: string; tamanho: string; quantidade: number; preco_centavos: number }[];
};

/** Sem dados pessoais: a página do pedido abre para quem tiver o link. */
const ORDER_COLUMNS =
  "id, numero, status, frete_nome, frete_prazo_dias, cupom, subtotal_centavos, desconto_centavos, frete_centavos, " +
  "total_centavos, mp_preferencia, mp_link, codigo_rastreio, criado_em, " +
  "pedido_itens (nome, cor_nome, tamanho, quantidade, preco_centavos)";

export async function getOrder(id: string): Promise<Order | null> {
  if (!isUuid(id)) return null;
  const { data, error } = await createAdminClient()
    .from("pedidos")
    .select(ORDER_COLUMNS)
    .eq("id", id)
    .maybeSingle<Order>();
  if (error) throw new Error(`Erro ao ler o pedido: ${error.message}`);
  return data;
}

async function rpc<T>(name: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await createAdminClient().rpc(name, args);
  if (error) throw new Error(`${name}: ${error.message}`);
  return data as T;
}

/**
 * Aplica ao pedido o que o Mercado Pago informou. Pode rodar várias vezes para o
 * mesmo pagamento. O pagamento deve vir sempre da API, nunca do corpo de um aviso.
 */
export async function applyPayment(payment: Payment): Promise<void> {
  const orderId = payment.external_reference;
  if (!isUuid(orderId)) return;
  const paymentId = String(payment.id);

  switch (payment.status) {
    case "pending":
    case "in_process":
      await rpc("estender_reserva", { p_pedido: orderId });
      return;

    case "refunded":
    case "charged_back":
      await rpc("marcar_estornado", { p_pedido: orderId, p_pagamento: paymentId });
      return;

    case "approved": {
      const order = await getOrder(orderId);
      if (!order) return;
      if (payment.currency_id !== "BRL" || Math.round(payment.transaction_amount * 100) !== order.total_centavos) {
        console.error(`[pedido ${order.numero}] pagamento ${paymentId} com valor diferente do pedido: confira à mão`);
        return;
      }
      const result = await rpc<string>("confirmar_pagamento", { p_pedido: orderId, p_pagamento: paymentId });
      if (result === "estornar" || result === "duplicado") {
        console.warn(`[pedido ${order.numero}] devolvendo o pagamento ${paymentId}: ${result}`);
        await refundPayment(payment.id);
        if (result === "estornar") await rpc("marcar_estornado", { p_pedido: orderId, p_pagamento: paymentId });
      }
    }
  }
}

/** Busca os pagamentos do pedido no Mercado Pago: cobre avisos atrasados ou perdidos. */
export async function syncOrder(orderId: string): Promise<void> {
  for (const payment of await findPayments(orderId)) await applyPayment(payment);
}
