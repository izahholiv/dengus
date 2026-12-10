import { getProducts } from "@/lib/catalog";
import type { SearchItem } from "@/lib/search";

/** Lista leve de produtos para a busca do topo do site. */
export async function GET() {
  const products = await getProducts();
  const items: SearchItem[] = products.map((p) => ({
    slug: p.slug,
    name: p.name,
    priceCents: p.priceCents,
    image: p.colors[0].image,
  }));
  return Response.json(items);
}
