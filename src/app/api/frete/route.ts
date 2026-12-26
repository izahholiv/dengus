import { getProducts } from "@/lib/catalog";
import { quoteShipping } from "@/lib/melhor-envio";
import { site } from "@/lib/site";

const MAX_LINES = 30;
const fail = (error: string, status: number) => Response.json({ error }, { status });

/** Cotação de frete da sacola. Preços vêm do banco, nunca do navegador. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { cep?: unknown; items?: unknown } | null;
  const cep = typeof body?.cep === "string" ? body.cep.replace(/\D/g, "") : "";
  if (cep.length !== 8) return fail("Informe um CEP com 8 números.", 400);
  if (!Array.isArray(body?.items) || body.items.length === 0 || body.items.length > MAX_LINES) {
    return fail("Sacola inválida.", 400);
  }

  try {
    const products = await getProducts();
    const items: { id: string; priceCents: number; quantity: number }[] = [];
    for (const raw of body.items as ({ slug?: unknown; color?: unknown; size?: unknown; quantity?: unknown } | null)[]) {
      const product = products.find((p) => p.slug === raw?.slug);
      const variant = product?.variants.find((v) => v.colorSlug === raw?.color && v.size === raw?.size);
      const quantity = Number(raw?.quantity);
      if (!product || !variant || !Number.isInteger(quantity) || quantity < 1 || quantity > variant.stock) {
        return fail("Um item da sacola não está mais disponível nessa quantidade.", 409);
      }
      items.push({
        id: `${product.slug}:${variant.colorSlug}:${variant.size}`,
        priceCents: product.priceCents,
        quantity,
      });
    }

    const options = await quoteShipping(cep, items);
    const subtotal = items.reduce((sum, i) => sum + i.priceCents * i.quantity, 0);
    // Frete grátis vale para a opção mais barata (a primeira da lista).
    if (subtotal >= site.promo.freeShippingCents && options.length > 0) options[0].priceCents = 0;
    return Response.json({ options });
  } catch (error) {
    console.error("[frete]", error instanceof Error ? error.message : error);
    return fail("Não conseguimos calcular o frete agora. Tente de novo em instantes.", 502);
  }
}
