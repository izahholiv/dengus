import "server-only";
import { site } from "@/lib/site";

const API = "https://api.mercadopago.com";
const MINUTE_MS = 60_000;

/** O cliente tem 30 min para abrir o pagamento e concluir. */
const LINK_MINUTES = 30;
/**
 * Um Pix precisa valer pelo menos 30 min depois de gerado (regra do Mercado Pago).
 * Como pode ser gerado no fim dos 30 min do link, vence 65 min após o pedido.
 * Deve ficar abaixo dos 70 min de estender_reserva() no banco.
 */
const PIX_MINUTES = 65;

export type Payment = {
  id: number;
  status: string;
  external_reference: string | null;
  transaction_amount: number;
  currency_id: string;
};

async function call<T>(path: string, init: { method?: string; body?: unknown; idempotencyKey?: string } = {}): Promise<T> {
  const token = process.env.MERCADOPAGO_ACCESS_TOKEN?.trim();
  if (!token) throw new Error("Falta MERCADOPAGO_ACCESS_TOKEN nas variáveis de ambiente");
  const res = await fetch(`${API}${path}`, {
    method: init.method ?? "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(init.idempotencyKey ? { "X-Idempotency-Key": init.idempotencyKey } : {}),
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) {
    // Só código e mensagem: o corpo pode repetir dados do cliente.
    const detail = (await res.json().catch(() => null)) as { message?: string } | null;
    throw new Error(`Mercado Pago ${init.method ?? "GET"} ${path.split("?")[0]}: HTTP ${res.status} ${detail?.message ?? ""}`);
  }
  return (await res.json()) as T;
}

type PreferenceInput = {
  orderId: string;
  orderNumber: number;
  totalCents: number;
  description: string;
  payer: { name: string; email: string; cpf: string };
  origin: string;
};

/** Cria o link de pagamento (Checkout Pro): Pix e cartão em até 3x, sem boleto. */
export async function createPreference(input: PreferenceInput): Promise<{ id: string; url: string }> {
  const now = Date.now();
  const at = (minutes: number) => new Date(now + minutes * MINUTE_MS).toISOString();
  const orderUrl = `${input.origin}/pedido/${input.orderId}`;
  // O Mercado Pago só aceita https: no localhost, a volta e os avisos automáticos ficam de fora.
  const isPublic = input.origin.startsWith("https://");
  const [firstName, ...lastNames] = input.payer.name.split(/\s+/);

  const preference = await call<{ id: string; init_point: string }>("/checkout/preferences", {
    method: "POST",
    idempotencyKey: `preferencia-${input.orderId}`,
    body: {
      // Um item só, com o total final (produtos - cupom + frete): o valor cobrado é exatamente o do pedido.
      items: [
        {
          id: input.orderId,
          title: `Pedido ${site.name} nº ${input.orderNumber}`,
          description: input.description.slice(0, 250),
          quantity: 1,
          currency_id: "BRL",
          unit_price: input.totalCents / 100,
        },
      ],
      payer: {
        name: firstName,
        surname: lastNames.join(" "),
        email: input.payer.email,
        identification: { type: "CPF", number: input.payer.cpf },
      },
      external_reference: input.orderId,
      statement_descriptor: site.name.toUpperCase(),
      payment_methods: {
        excluded_payment_types: [{ id: "ticket" }, { id: "atm" }],
        installments: site.promo.installments,
      },
      expires: true,
      expiration_date_from: at(-1),
      expiration_date_to: at(LINK_MINUTES),
      date_of_expiration: at(PIX_MINUTES),
      ...(isPublic && {
        back_urls: { success: orderUrl, pending: orderUrl, failure: orderUrl },
        auto_return: "approved",
        notification_url: `${input.origin}/api/mercado-pago/webhook`,
      }),
    },
  });
  return { id: preference.id, url: preference.init_point };
}

/** Desativa um link de pagamento que não vale mais. */
export async function closePreference(id: string): Promise<void> {
  await call(`/checkout/preferences/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: { expires: true, expiration_date_to: new Date().toISOString() },
  });
}

export const getPayment = (id: string) => call<Payment>(`/v1/payments/${encodeURIComponent(id)}`);

export async function findPayments(orderId: string): Promise<Payment[]> {
  const params = new URLSearchParams({ external_reference: orderId, sort: "date_created", criteria: "asc" });
  const data = await call<{ results?: Payment[] }>(`/v1/payments/search?${params}`);
  return data.results ?? [];
}

/** Devolve o valor total. A chave fixa impede devolver duas vezes o mesmo pagamento. */
export async function refundPayment(id: number): Promise<void> {
  await call(`/v1/payments/${id}/refunds`, { method: "POST", body: {}, idempotencyKey: `estorno-${id}` });
}
