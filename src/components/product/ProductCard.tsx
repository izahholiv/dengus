"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { ColorDots } from "@/components/ui/ColorDots";
import { Price } from "@/components/ui/Price";
import { SafeImage } from "@/components/ui/SafeImage";
import { colorStock, totalStock, type Product } from "@/types/product";

type Props = {
  product: Product;
  preload?: boolean;
};

export function ProductCard({ product, preload }: Props) {
  const [colorSlug, setColorSlug] = useState(product.colors[0].slug);
  const color = product.colors.find((c) => c.slug === colorSlug) ?? product.colors[0];
  const href = `/produto/${product.slug}?cor=${color.slug}`;
  const soldOut = totalStock(product) === 0;
  const soldOutColors = product.colors.filter((c) => colorStock(product, c.slug) === 0).map((c) => c.slug);

  return (
    <article className="group flex flex-col">
      <Link href={href} className="relative block aspect-[6/5] overflow-hidden bg-photo">
        <SafeImage
          src={color.image}
          alt={`${product.name} na cor ${color.label.toLowerCase()}`}
          fill
          preload={preload}
          sizes="(min-width: 768px) 467px, 100vw"
          className="object-contain transition-transform duration-500 ease-out md:group-hover:scale-[1.03]"
        />
        {soldOut ? (
          <Badge tone="black" className="absolute top-0 left-0">
            Esgotado
          </Badge>
        ) : (
          <Badge className="absolute top-0 left-0">{product.badge}</Badge>
        )}
      </Link>
      <div className="mt-3 flex flex-col">
        <h3 className="text-[19px] leading-tight uppercase">
          <Link href={href} className="hover:underline">
            {product.name}
          </Link>
        </h3>
        <Price cents={product.priceCents} className="text-[19px] leading-tight font-bold" />
        <ColorDots
          colors={product.colors}
          selected={color.slug}
          onSelect={setColorSlug}
          soldOut={soldOutColors}
          label={`Cores de ${product.name}`}
          className="mt-1"
        />
      </div>
    </article>
  );
}
