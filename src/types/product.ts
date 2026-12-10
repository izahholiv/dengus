/** Tamanho como cadastrado no banco (ex.: P, M, G). */
export type SizeCode = string;

export type ProductColor = {
  slug: string;
  label: string;
  swatch: string;
  /** Link da foto (Supabase Storage) ou caminho em public/, ex.: /images/001-preta.webp */
  image: string;
  /** Foto das costas (opcional). */
  backImage?: string;
};

export type ProductVariant = {
  colorSlug: string;
  size: SizeCode;
  stock: number;
};

export type SizeMeasure = {
  size: SizeCode;
  /** cm; null quando não cadastrado */
  widthCm: number | null;
  lengthCm: number | null;
};

export type Product = {
  slug: string;
  name: string;
  priceCents: number;
  badge: string;
  description: string;
  details: string[];
  /** Na ordem do cadastro (P, M, G...). */
  sizes: SizeCode[];
  sizeChart: SizeMeasure[];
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
