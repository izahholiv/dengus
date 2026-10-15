"use client";

import { useSearchParams } from "next/navigation";
import type { Product } from "@/types/product";
import { ProductDetail } from "./ProductDetail";

/** Lê ?cor= da URL. Fica dentro de um Suspense na página do produto. */
export function ProductDetailFromUrl({ product }: { product: Product }) {
  const cor = useSearchParams().get("cor");
  // A key reinicia a seleção quando se chega por um link com outra cor.
  return <ProductDetail key={cor ?? ""} product={product} initialColor={cor} />;
}
