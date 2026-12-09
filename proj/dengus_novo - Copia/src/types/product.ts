export type SizeCode = "P" | "M" | "G";

export type ProductColor = {
  slug: string;
  label: string;
  swatch: string;
  /** Caminho da foto em public/, ex.: /images/001-preta.webp */
  image: string;
  /** Foto das costas (opcional). */
  backImage?: string;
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
