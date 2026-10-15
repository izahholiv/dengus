import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { ColorDots } from "@/components/ui/ColorDots";
import { Price } from "@/components/ui/Price";
import { SafeImage } from "@/components/ui/SafeImage";
import type { Product } from "@/types/product";

type Props = {
  product: Product;
  preload?: boolean;
};

export function ProductCard({ product, preload }: Props) {
  const color = product.colors[0];
  const href = `/produto/${product.slug}?cor=${color.slug}`;

  return (
    <article className="flex flex-col">
      <Link href={href} className="relative block aspect-[6/5] overflow-hidden bg-photo">
        <SafeImage
          src={color.image}
          alt={`${product.name} na cor ${color.label.toLowerCase()}`}
          fill
          preload={preload}
          sizes="(min-width: 768px) 467px, 100vw"
          className="object-contain"
        />
        <Badge className="absolute top-0 left-0">{product.badge}</Badge>
      </Link>
      <div className="mt-3 flex flex-col">
        <h3 className="text-[19px] leading-tight uppercase">
          <Link href={href} className="hover:underline">
            {product.name}
          </Link>
        </h3>
        <Price cents={product.priceCents} className="text-[19px] leading-tight font-bold" />
        <ColorDots colors={product.colors} selected={color.slug} className="mt-1" />
      </div>
    </article>
  );
}
