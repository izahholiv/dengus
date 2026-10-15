import type { Metadata } from "next";
import { ProductCard } from "@/components/product/ProductCard";
import { Container } from "@/components/ui/Container";
import { products } from "@/data/products";

export const metadata: Metadata = {
  title: "Loja",
  description: "Drop 1 da Dengus: camisetas oversized 100% algodão em tiragem limitada.",
};

export default function ShopPage() {
  return (
    <Container className="py-10 md:py-16">
      <header className="mb-10 md:mb-14">
        <h1 className="heading text-5xl md:text-7xl">Drop 1</h1>
        <p className="mt-3 text-muted">
          {products.length} modelos · tiragem limitada
        </p>
      </header>
      <h2 className="sr-only">Produtos</h2>
      <div className="mx-auto grid max-w-[1024px] grid-cols-1 gap-12 md:grid-cols-2 md:gap-[90px]">
        {products.map((product, i) => (
          <ProductCard key={product.slug} product={product} preload={i < 2} />
        ))}
      </div>
    </Container>
  );
}
