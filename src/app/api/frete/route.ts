import { CartError, quoteCart } from "@/lib/shipping";

const fail = (error: string, status: number) => Response.json({ error }, { status });

/** Cotação de frete da sacola. Preços vêm do banco, nunca do navegador. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { cep?: unknown; items?: unknown } | null;
  const cep = typeof body?.cep === "string" ? body.cep.replace(/\D/g, "") : "";
  if (cep.length !== 8) return fail("Informe um CEP com 8 números.", 400);

  try {
    return Response.json(await quoteCart(cep, body?.items));
  } catch (error) {
    if (error instanceof CartError) return fail(error.message, 409);
    console.error("[frete]", error instanceof Error ? error.message : error);
    return fail("Não conseguimos calcular o frete agora. Tente de novo em instantes.", 502);
  }
}
