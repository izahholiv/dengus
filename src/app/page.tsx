import { Hero } from "@/components/home/Hero";
import { Lookbook } from "@/components/home/Lookbook";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { ProductCard } from "@/components/product/ProductCard";
import { getProducts } from "@/lib/catalog";

export default async function Home() {
  const products = await getProducts();
  return (
    <>
      <Hero />
      <AnnouncementBar />

      <section id="drop" aria-labelledby="drop-title" className="scroll-mt-[76px] px-4 py-12 md:px-8 md:py-[60px]">
        <h2 id="drop-title" className="sr-only">Drop 1</h2>
        <div className="mx-auto grid max-w-[1024px] grid-cols-1 gap-12 md:grid-cols-2 md:gap-[90px]">
          {products.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>

      <Lookbook />
    </>
  );
}
