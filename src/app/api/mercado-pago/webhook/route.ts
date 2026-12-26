import type { NextRequest } from "next/server";
import { getPayment } from "@/lib/mercado-pago";
import { applyPayment } from "@/lib/orders";

/**
 * Avisos do Mercado Pago. O conteúdo do aviso não é confiável (qualquer um pode chamar
 * este endereço): só aproveitamos o número do pagamento e consultamos a API com a nossa chave.
 */
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as { type?: string; data?: { id?: unknown } } | null;
  const params = request.nextUrl.searchParams;
  const type = body?.type ?? params.get("type") ?? params.get("topic");
  const id = String(body?.data?.id ?? params.get("data.id") ?? params.get("id") ?? "");
  if (type !== "payment" || !/^\d{1,20}$/.test(id)) return new Response(null, { status: 200 });

  try {
    await applyPayment(await getPayment(id));
    return new Response(null, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    // Pagamento que não existe na nossa conta (ex.: simulação do painel): não adianta reenviar.
    if (message.includes("HTTP 404")) return new Response(null, { status: 200 });
    console.error("[mercado-pago] aviso:", message);
    // Resposta de erro faz o Mercado Pago tentar de novo mais tarde.
    return new Response(null, { status: 500 });
  }
}
