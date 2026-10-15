import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductDetail } from "@/components/product/ProductDetail";
import { ProductDetailFromUrl } from "@/components/product/ProductDetailFromUrl";
import { Container } from "@/components/ui/Container";
import { getAllProductSlugs, getProduct, products } from "@/data/products";

export function generateStaticParams() {
  return getAllProductSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/produto/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return { title: "Produto não encontrado" };
  const image = product.colors[0].image;
  return {
    title: product.name,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: [typeof image === "string" ? image : image[image.length - 1]],
    },
  };
}

export default async function ProductPage({ params }: PageProps<"/produto/[slug]">) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const related = products.filter((p) => p.slug !== product.slug);

  return (
    <>
      <Container className="py-6 md:py-10">
        <nav aria-label="Navegação estrutural" className="mb-6 text-xs text-muted">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-black hover:underline">
                Início
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/loja" className="hover:text-black hover:underline">
                Loja
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-black">
              {product.name}
            </li>
          </ol>
        </nav>

        <Suspense fallback={<ProductDetail product={product} />}>
          <ProductDetailFromUrl product={product} />
        </Suspense>
      </Container>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="border-t border-line py-14 md:py-20">
          <Container>
            <h2 id="related-title" className="heading mb-8 text-2xl md:text-3xl">
              Você também pode gostar
            </h2>
            <div className="grid grid-cols-1 gap-12 md:grid-cols-2 md:gap-[90px]">
              {related.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}
