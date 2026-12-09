"use client";

import { Check, ChevronDown } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ColorDots } from "@/components/ui/ColorDots";
import { Price } from "@/components/ui/Price";
import { useCart, useMounted, lineId } from "@/lib/cart-store";
import { cn } from "@/lib/cn";
import { site } from "@/lib/site";
import { colorStock, variantStock, type Product, type SizeCode } from "@/types/product";

// Medidas da peça (cm).
const measurements: Record<SizeCode, { width: string; length: string }> = {
  P: { width: "54", length: "70" },
  M: { width: "58", length: "74" },
  G: { width: "62", length: "78" },
};

type Props = {
  product: Product;
  /** Cor vinda do parâmetro ?cor= da URL. */
  initialColor?: string | null;
};

function pickInitialColor(product: Product, requested?: string | null) {
  if (requested && product.colors.some((c) => c.slug === requested)) return requested;
  return (product.colors.find((c) => colorStock(product, c.slug) > 0) ?? product.colors[0]).slug;
}

function Accordion({ title, children, defaultOpen }: { title: string; children: ReactNode; defaultOpen?: boolean }) {
  return (
    <details className="group border-b border-line" open={defaultOpen}>
      <summary className="flex items-center justify-between py-4 text-sm font-bold tracking-wide uppercase">
        {title}
        <ChevronDown
          size={20}
          strokeWidth={1.5}
          aria-hidden="true"
          className="transition-transform duration-200 group-open:rotate-180"
        />
      </summary>
      <div className="pb-5 text-[15px] leading-relaxed">{children}</div>
    </details>
  );
}

export function ProductDetail({ product, initialColor }: Props) {
  const [colorSlug, setColorSlug] = useState(() => pickInitialColor(product, initialColor));
  const [size, setSize] = useState<SizeCode | null>(null);
  const [view, setView] = useState<"front" | "back">("front");
  const [justAdded, setJustAdded] = useState(false);
  const [addedOnce, setAddedOnce] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const mounted = useMounted();
  const addLine = useCart((s) => s.addLine);
  const inCart = useCart((s) =>
    size ? (s.lines.find((l) => l.id === lineId(product.slug, colorSlug, size))?.quantity ?? 0) : 0,
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  const color = product.colors.find((c) => c.slug === colorSlug) ?? product.colors[0];
  const stockOfColor = colorStock(product, color.slug);
  const stock = size ? variantStock(product, color.slug, size) : stockOfColor;
  const remaining = stock - (mounted ? inCart : 0);
  const soldOutColors = product.colors.filter((c) => colorStock(product, c.slug) === 0).map((c) => c.slug);

  function chooseColor(slug: string) {
    setColorSlug(slug);
    // Mantém o tamanho só se ele existir na nova cor.
    if (size && variantStock(product, slug, size) === 0) setSize(null);
  }

  function add() {
    if (!size || remaining < 1) return;
    addLine({
      slug: product.slug,
      name: product.name,
      color: color.slug,
      colorLabel: color.label,
      size,
      priceCents: product.priceCents,
      image: color.image,
      maxStock: variantStock(product, color.slug, size),
    });
    setJustAdded(true);
    setAddedOnce(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setJustAdded(false), 2000);
  }

  let buttonLabel: ReactNode = "Adicionar à sacola";
  let disabled = false;
  if (stockOfColor === 0 || (size && stock === 0)) {
    buttonLabel = "Esgotado";
    disabled = true;
  } else if (justAdded) {
    buttonLabel = (
      <>
        <Check size={20} strokeWidth={2.5} aria-hidden="true" /> Adicionado à sacola
      </>
    );
  } else if (!size) {
    buttonLabel = "Escolha um tamanho";
    disabled = true;
  } else if (remaining < 1) {
    buttonLabel = "Todas as unidades já estão na sacola";
    disabled = true;
  }

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-12 lg:gap-16">
      <div className="self-start md:sticky md:top-[96px]">
        <div className="relative aspect-square w-full bg-photo">
          <Image
            src={view === "back" && color.backImage ? color.backImage : color.image}
            alt={`${product.name} na cor ${color.label.toLowerCase()}, ${view === "back" && color.backImage ? "costas" : "frente"}`}
            fill
            preload
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-contain mix-blend-multiply"
          />
        </div>
        {color.backImage && (
          <div role="group" aria-label="Fotos do produto" className="mt-3 flex gap-2">
            {(
              [
                ["front", color.image, "Frente"],
                ["back", color.backImage, "Costas"],
              ] as const
            ).map(([key, src, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={view === key}
                aria-label={`Ver ${label.toLowerCase()}`}
                onClick={() => setView(key)}
                className={cn(
                  "relative h-20 w-20 cursor-pointer border bg-photo transition-colors",
                  view === key ? "border-black" : "border-line hover:border-black",
                )}
              >
                <Image src={src} alt="" fill sizes="80px" className="object-contain mix-blend-multiply" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col">
        <div>
          <Badge>{product.badge}</Badge>
        </div>
        <h1 className="heading mt-4 text-[32px] md:text-[40px]">{product.name}</h1>
        <Price cents={product.priceCents} className="mt-4 text-[28px] leading-none font-bold" />
        <p className="mt-2 text-sm text-muted">em até {site.promo.installments}x sem juros</p>

        <fieldset className="mt-8">
          <legend className="text-sm font-bold tracking-wide uppercase">
            Cor: <span className="font-normal normal-case">{color.label}</span>
          </legend>
          <ColorDots
            colors={product.colors}
            selected={color.slug}
            onSelect={chooseColor}
            soldOut={soldOutColors}
            size={28}
            label="Cor"
            className="mt-3 gap-2"
          />
        </fieldset>

        <fieldset className="mt-6">
          <legend className="text-sm font-bold tracking-wide uppercase">Tamanho</legend>
          <div role="radiogroup" aria-label="Tamanho" className="mt-3 flex flex-wrap gap-2">
            {product.sizes.map((s) => {
              const available = variantStock(product, color.slug, s) > 0;
              const selected = s === size;
              return (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={available ? `Tamanho ${s}` : `Tamanho ${s} (esgotado)`}
                  disabled={!available}
                  onClick={() => setSize(s)}
                  className={cn(
                    "flex h-12 w-12 cursor-pointer items-center justify-center border text-sm font-bold transition-colors",
                    selected && "border-brand bg-brand text-white",
                    !selected && available && "border-black hover:bg-black hover:text-white",
                    !available && "cursor-not-allowed border-line bg-photo text-muted line-through",
                  )}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </fieldset>

        <p aria-live="polite" className={cn("mt-4 text-sm", stock > 0 && stock <= 5 ? "font-bold text-brand" : "text-muted")}>
          {stock === 0
            ? size
              ? "Esgotado neste tamanho."
              : "Esgotado nesta cor."
            : stock <= 5
              ? stock === 1
                ? "Corre: última unidade"
                : `Corre: últimas ${stock} unidades`
              : `${stock} disponíveis`}
        </p>

        <Button
          size="lg"
          fullWidth
          disabled={disabled}
          onClick={add}
          aria-live="polite"
          className="mt-4 h-14"
        >
          {buttonLabel}
        </Button>

        {addedOnce && (
          <Link href="/sacola" className="mt-3 self-start text-sm font-bold uppercase underline underline-offset-4 hover:text-brand">
            Ver sacola
          </Link>
        )}

        <p className="mt-4 text-xs text-muted">Frete e prazo combinados no WhatsApp após o pedido.</p>

        <div className="mt-8 border-t border-line">
          <Accordion title="Descrição" defaultOpen>
            <p>{product.description}</p>
          </Accordion>
          <Accordion title="Detalhes">
            <ul className="list-disc space-y-1 pl-5">
              {product.details.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </Accordion>
          <Accordion title="Tabela de medidas">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Medidas em centímetros</caption>
              <thead>
                <tr className="border-b border-line">
                  <th scope="col" className="py-2 font-bold">Tamanho</th>
                  <th scope="col" className="py-2 font-bold">Largura (cm)</th>
                  <th scope="col" className="py-2 font-bold">Comprimento (cm)</th>
                </tr>
              </thead>
              <tbody>
                {product.sizes.map((s) => (
                  <tr key={s} className="border-b border-line last:border-b-0">
                    <th scope="row" className="py-2 font-bold">{s}</th>
                    <td className="py-2">{measurements[s].width}</td>
                    <td className="py-2">{measurements[s].length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-xs text-muted">Medidas da peça aberta, sobre uma superfície plana.</p>
          </Accordion>
          <Accordion title="Trocas">
            <p>
              Para trocas e devoluções, entre em contato conosco por WhatsApp ou e-mail.{" "}
              <Link href="/trocas-e-devolucoes" className="underline underline-offset-4 hover:text-brand">
                Ver contatos
              </Link>
            </p>
          </Accordion>
        </div>
      </div>
    </div>
  );
}
