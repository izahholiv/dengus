export type SizeCode = "P" | "M" | "G" | "GG";

/** Um caminho de imagem, ou uma lista de alternativas tentadas em ordem. */
export type ImageSource = string | readonly string[];

export type ProductColor = {
  slug: string;
  label: string;
  swatch: string;
  image: ImageSource;
};

export type ProductVariant = {
  colorSlug: string;
  size: SizeCode;
  stock: number;
};

export type Product = {
  slug: string;
  name: string;
  priceCents: number;
  badge: string;
  description: string;
  details: string[];
  sizes: SizeCode[];
  colors: ProductColor[];
  variants: ProductVariant[];
};

export function variantStock(product: Product, colorSlug: string, size: SizeCode): number {
  return (
    product.variants.find((v) => v.colorSlug === colorSlug && v.size === size)?.stock ?? 0
  );
}

export function colorStock(product: Product, colorSlug: string): number {
  return product.variants
    .filter((v) => v.colorSlug === colorSlug)
    .reduce((sum, v) => sum + v.stock, 0);
}

export function totalStock(product: Product): number {
  return product.variants.reduce((sum, v) => sum + v.stock, 0);
}
