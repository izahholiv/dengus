import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import type { Product } from "@/types/product";
import { supabaseEnv } from "@/lib/supabase/server";

/** Tag do cache do catálogo: quem altera estoque pelo site chama updateTag(CATALOG_TAG). */
export const CATALOG_TAG = "catalogo";

type ProdutoRow = {
  slug: string;
  nome: string;
  preco: number | string;
  selo: string;
  descricao: string;
  detalhes: string[] | null;
  ordem: number;
};
type CorRow = {
  produto: string;
  cor: string;
  nome: string;
  cor_hex: string;
  foto_frente: string;
  foto_costas: string | null;
  ordem: number;
};
type TamanhoRow = {
  produto: string;
  tamanho: string;
  largura_cm: number | string | null;
  comprimento_cm: number | string | null;
  ordem: number;
};
type EstoqueRow = { produto: string; cor: string; tamanho: string; quantidade: number };

const byOrder = <T extends { ordem: number }>(a: T, b: T) => a.ordem - b.ordem;
const toNumber = (v: number | string | null) => (v === null || v === "" ? null : Number(v));

/**
 * Lê o catálogo inteiro do Supabase (só produtos ativos), já no formato que o site usa.
 * Fica em cache por pouco tempo: mudanças feitas no painel aparecem em até ~1 minuto.
 */
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife({ stale: 30, revalidate: 30, expire: 3600 });

  const { url, key } = supabaseEnv();
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

  const [produtos, cores, tamanhos, estoque] = await Promise.all([
    db.from("produtos").select("slug, nome, preco, selo, descricao, detalhes, ordem").eq("ativo", true),
    db.from("produto_cores").select("produto, cor, nome, cor_hex, foto_frente, foto_costas, ordem"),
    db.from("produto_tamanhos").select("produto, tamanho, largura_cm, comprimento_cm, ordem"),
    db.from("estoque").select("produto, cor, tamanho, quantidade"),
  ]);
  for (const r of [produtos, cores, tamanhos, estoque]) {
    if (r.error) throw new Error(`Erro ao ler o catálogo no Supabase: ${r.error.message}`);
  }

  const colorRows = (cores.data ?? []) as CorRow[];
  const sizeRows = (tamanhos.data ?? []) as TamanhoRow[];
  const stockRows = (estoque.data ?? []) as EstoqueRow[];

  return ((produtos.data ?? []) as ProdutoRow[])
    .sort(byOrder)
    .map((p): Product => {
      const colors = colorRows.filter((c) => c.produto === p.slug).sort(byOrder);
      const sizes = sizeRows.filter((s) => s.produto === p.slug).sort(byOrder);
      return {
        slug: p.slug,
        name: p.nome,
        priceCents: Math.round(Number(p.preco) * 100),
        badge: p.selo,
        description: p.descricao,
        details: p.detalhes ?? [],
        sizes: sizes.map((s) => s.tamanho),
        sizeChart: sizes.map((s) => ({
          size: s.tamanho,
          widthCm: toNumber(s.largura_cm),
          lengthCm: toNumber(s.comprimento_cm),
        })),
        colors: colors.map((c) => ({
          slug: c.cor,
          label: c.nome,
          swatch: c.cor_hex,
          image: c.foto_frente,
          backImage: c.foto_costas || undefined,
        })),
        variants: stockRows
          .filter((v) => v.produto === p.slug)
          .map((v) => ({ colorSlug: v.cor, size: v.tamanho, stock: v.quantidade })),
      };
    })
    // Sem cor ou sem tamanho o produto não tem como ser comprado: fica fora do site.
    .filter((p) => p.colors.length > 0 && p.sizes.length > 0);
}

export async function getProduct(slug: string): Promise<Product | undefined> {
  return (await getProducts()).find((p) => p.slug === slug);
}

export async function getProductSlugs(): Promise<string[]> {
  return (await getProducts()).map((p) => p.slug);
}
