"use client";

import { Minus, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { WhatsAppIcon } from "@/components/icons/BrandIcons";
import { ShippingQuote } from "@/components/cart/ShippingQuote";
import { Button } from "@/components/ui/Button";
import { Price } from "@/components/ui/Price";
import { selectSubtotal, useCart, useMounted, type CartLine } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";
import { buildOrderMessage } from "@/lib/order";
import { site, whatsappLink } from "@/lib/site";

function QuantityControl({ line }: { line: CartLine }) {
  const setQty = useCart((s) => s.setQty);
  const btn =
    "flex h-10 w-10 cursor-pointer items-center justify-center transition-colors hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:text-line disabled:hover:bg-transparent";
  return (
    <div className="inline-flex items-center border border-black" role="group" aria-label={`Quantidade de ${line.name}`}>
      <button
        type="button"
        className={btn}
        onClick={() => setQty(line.id, line.quantity - 1)}
        disabled={line.quantity <= 1}
        aria-label="Diminuir quantidade"
      >
        <Minus size={16} strokeWidth={1.5} aria-hidden="true" />
      </button>
      <span className="w-10 text-center text-sm font-bold tabular-nums" aria-live="polite">
        {line.quantity}
      </span>
      <button
        type="button"
        className={btn}
        onClick={() => setQty(line.id, line.quantity + 1)}
        disabled={line.quantity >= line.maxStock}
        aria-label="Aumentar quantidade"
      >
        <Plus size={16} strokeWidth={1.5} aria-hidden="true" />
      </button>
    </div>
  );
}

function FreeShippingBar({ subtotal }: { subtotal: number }) {
  const goal = site.promo.freeShippingCents;
  const missing = Math.max(goal - subtotal, 0);
  const progress = Math.min(subtotal / goal, 1);
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm" aria-live="polite">
        {missing > 0 ? (
          <>
            Faltam <strong>{formatPrice(missing)}</strong> para o frete grátis
          </>
        ) : (
          <strong className="text-brand">Você ganhou frete grátis!</strong>
        )}
      </p>
      <div
        role="progressbar"
        aria-label="Progresso para o frete grátis"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        className="h-1.5 w-full bg-line"
      >
        <div className="h-full bg-brand transition-[width] duration-300" style={{ width: `${progress * 100}%` }} />
      </div>
    </div>
  );
}

export function CartView() {
  const mounted = useMounted();
  const lines = useCart((s) => s.lines);
  const subtotal = useCart(selectSubtotal);
  const removeLine = useCart((s) => s.removeLine);

  if (!mounted) {
    return <p className="py-10 text-muted">Carregando sua sacola…</p>;
  }

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-start gap-6 py-10">
        <p className="text-lg">Sua sacola está vazia.</p>
        <Button href="/loja">Ver o Drop 1</Button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_380px] lg:gap-16">
      <ul className="border-t border-line">
        {lines.map((line) => (
          <li key={line.id} className="flex gap-4 border-b border-line py-6 md:gap-6">
            <Link
              href={`/produto/${line.slug}?cor=${line.color}`}
              className="relative block aspect-[6/5] w-24 shrink-0 self-start bg-photo md:w-36"
            >
              <Image src={line.image} alt={`${line.name} na cor ${line.colorLabel.toLowerCase()}`} fill sizes="144px" className="object-contain mix-blend-multiply" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                <Link href={`/produto/${line.slug}?cor=${line.color}`} className="font-bold uppercase hover:underline">
                  {line.name}
                </Link>
                <Price cents={line.quantity * line.priceCents} className="font-bold" />
              </div>
              <p className="text-sm text-muted">
                Cor: {line.colorLabel} / Tamanho: {line.size}
              </p>
              <p className="text-sm">
                <Price cents={line.priceCents} /> <span className="text-muted">cada</span>
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-3">
                <QuantityControl line={line} />
                <button
                  type="button"
                  onClick={() => removeLine(line.id)}
                  className="cursor-pointer text-sm underline underline-offset-4 hover:text-brand"
                  aria-label={`Remover ${line.name} (${line.colorLabel} / ${line.size})`}
                >
                  Remover
                </button>
              </div>
              {line.quantity >= line.maxStock && (
                <p className="text-xs text-brand">Você já tem todas as unidades disponíveis deste tamanho.</p>
              )}
            </div>
          </li>
        ))}
      </ul>

      <aside aria-label="Resumo do pedido" className="self-start lg:sticky lg:top-[100px]">
        <div className="flex flex-col gap-5 bg-photo p-6">
          <h2 className="heading text-xl">Resumo</h2>
          <div className="flex items-baseline justify-between">
            <span>Subtotal</span>
            <Price cents={subtotal} className="text-xl font-bold" />
          </div>
          <FreeShippingBar subtotal={subtotal} />
          <ShippingQuote lines={lines} />
          <p className="text-sm text-muted">
            em até {site.promo.installments}x sem juros
            {subtotal > 0 && ` de ${formatPrice(Math.round(subtotal / site.promo.installments))}`}
          </p>
          <Button
            href={whatsappLink(buildOrderMessage(lines))}
            target="_blank"
            rel="noopener noreferrer"
            size="lg"
            fullWidth
            className="h-auto py-4 text-center"
          >
            <WhatsAppIcon size={20} /> Finalizar pedido pelo WhatsApp
          </Button>
          <Button href="/loja" variant="secondary" fullWidth>
            Continuar comprando
          </Button>
          <p className="text-xs text-muted">O frete escolhido é confirmado com você no WhatsApp.</p>
        </div>
      </aside>
    </div>
  );
}
