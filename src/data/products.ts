import type { Product, ProductVariant, SizeCode } from "@/types/product";

/*
 * FOTOS DOS PRODUTOS (em public/images/)
 * Uma foto quadrada (fundo branco) da frente por cor, mais a foto das costas
 * (igual nos dois modelos). Os nomes precisam bater exatamente com os arquivos.
 */
const images = {
  "001": {
    preta: "/images/001-preta.webp",
    branca: "/images/001-branca.webp",
  },
  "002": {
    preta: "/images/002-preta.webp",
    branca: "/images/002-branca.webp",
  },
} as const;

const backImages = {
  preta: "/images/costas-preta.webp",
  branca: "/images/costas-branca.webp",
} as const;

const sizes: SizeCode[] = ["P", "M", "G"];

const swatches = {
  preta: "#000000",
  branca: "#F1F1F1",
};

/** Detalhes iguais nos dois modelos; só a estampa muda. */
function detailsWith(print: string) {
  return ["100% algodão", "Modelagem oversized", print, "Peças limitadas do Drop 01"];
}

/** Monta as variantes a partir de { cor: [P, M, G] }. */
function stockTable(table: Record<string, [number, number, number]>): ProductVariant[] {
  return Object.entries(table).flatMap(([colorSlug, counts]) =>
    sizes.map((size, i) => ({ colorSlug, size, stock: counts[i] })),
  );
}

export const products: Product[] = [
  {
    slug: "camiseta-oversized-001",
    name: "CAMISETA OVERSIZED - 001",
    priceCents: 12900,
    badge: "100% ALGODÃO",
    description:
      "A Camisa 001 marca o início da nossa história, representando a primeira ideia que ganhou forma e se transformou em algo maior. Confeccionada em tecido 100% algodão, com modelagem oversized para um caimento mais amplo e confortável, a peça conta com estampa em silk, que proporciona maior durabilidade.",
    details: detailsWith("Estampa em silk"),
    sizes,
    colors: [
      { slug: "preta", label: "Preta", swatch: swatches.preta, image: images["001"].preta, backImage: backImages.preta },
      { slug: "branca", label: "Branca", swatch: swatches.branca, image: images["001"].branca, backImage: backImages.branca },
    ],
    variants: stockTable({
      preta: [4, 7, 8],
      branca: [6, 8, 5],
    }),
  },
  {
    slug: "camiseta-oversized-002",
    name: "CAMISETA OVERSIZED - 002",
    priceCents: 12900,
    badge: "100% ALGODÃO",
    description:
      "A Camisa 002 aposta nos detalhes. Confeccionada em tecido 100% algodão, com modelagem oversized que proporciona um caimento amplo e confortável, a peça apresenta uma estampa bordada em tamanho reduzido, que agrega personalidade e acabamento.",
    details: detailsWith("Estampa bordada"),
    sizes,
    colors: [
      { slug: "preta", label: "Preta", swatch: swatches.preta, image: images["002"].preta, backImage: backImages.preta },
      { slug: "branca", label: "Branca", swatch: swatches.branca, image: images["002"].branca, backImage: backImages.branca },
    ],
    variants: stockTable({
      preta: [3, 6, 7],
      branca: [5, 9, 6],
    }),
  },
];

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getAllProductSlugs(): string[] {
  return products.map((p) => p.slug);
}

/** Remove acentos e passa para minúsculas. */
function normalize(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

/** Busca por nome, ignorando acentos e maiúsculas. Todas as palavras precisam aparecer. */
export function searchProducts(query: string): Product[] {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];
  return products.filter((p) => {
    const name = normalize(p.name);
    return terms.every((term) => name.includes(term));
  });
}
