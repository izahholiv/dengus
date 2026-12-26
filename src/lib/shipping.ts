import "server-only";
import { getProducts } from "@/lib/catalog";
import { quoteShipping, type ShippingOption } from "@/lib/melhor-envio";
import { site } from "@/lib/site";

const MAX_LINES = 30;
const MAX_QUANTITY = 50;

/** Problema na sacola que o cliente pode resolver; a mensagem pode ir para a tela. */
export class CartError extends Error {}

export type CartQuote = { options: ShippingOption[]; subtotalCents: number };

/**
 * Cota o frete da sacola com os preços do banco e aplica o frete grátis.
 * Não confere estoque: quem decide é criar_pedido(), que reserva as peças.
 */
export async function quoteCart(cep: string, rawItems: unknown): Promise<CartQuote> {
  if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > MAX_LINES) {
    throw new CartError("Sacola inválida.");
  }
  const products = await getProducts();
  const items = (rawItems as ({ slug?: unknown; color?: unknown; size?: unknown; quantity?: unknown } | null)[]).map((raw) => {
    const product = products.find((p) => p.slug === raw?.slug);
    const variant = product?.variants.find((v) => v.colorSlug === raw?.color && v.size === raw?.size);
    if (!product || !variant) throw new CartError("Um item da sacola não está mais à venda.");
    const quantity = Number(raw?.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) throw new CartError("Quantidade inválida.");
    return { id: `${product.slug}:${variant.colorSlug}:${variant.size}`, priceCents: product.priceCents, quantity };
  });

  const options = await quoteShipping(cep, items);
  const subtotalCents = items.reduce((sum, i) => sum + i.priceCents * i.quantity, 0);
  // Frete grátis (pelo valor sem cupom) vale para a opção mais barata, a primeira da lista.
  if (subtotalCents >= site.promo.freeShippingCents && options.length > 0) options[0].priceCents = 0;
  return { options, subtotalCents };
}
