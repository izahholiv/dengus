/** Item da busca do topo (vem de /api/produtos). */
export type SearchItem = { slug: string; name: string; priceCents: number; image: string };

/** Remove acentos e passa para minúsculas. */
function normalize(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

/** Busca por nome, ignorando acentos e maiúsculas. Todas as palavras precisam aparecer. */
export function searchByName<T extends { name: string }>(items: T[], query: string): T[] {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];
  return items.filter((item) => {
    const name = normalize(item.name);
    return terms.every((term) => name.includes(term));
  });
}
