"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import type { CartLine } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";
import type { ShippingOption } from "@/lib/melhor-envio";

type Result = { key: string; options?: ShippingOption[]; error?: string };

function maskCep(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
}

export function ShippingQuote({ lines }: { lines: CartLine[] }) {
  const [cep, setCep] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  // Mudou o CEP ou a sacola: a cotação anterior deixa de valer.
  const key = `${cep}|${lines.map((l) => `${l.id}x${l.quantity}`).join(",")}`;
  const current = result?.key === key ? result : null;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (cep.length !== 9) {
      setResult({ key, error: "Informe um CEP com 8 números." });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/frete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cep,
          items: lines.map((l) => ({ slug: l.slug, color: l.color, size: l.size, quantity: l.quantity })),
        }),
      });
      const data = (await res.json()) as { options?: ShippingOption[]; error?: string };
      setResult({ key, options: data.options, error: data.error });
    } catch {
      setResult({ key, error: "Não conseguimos calcular o frete agora. Tente de novo em instantes." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <form onSubmit={onSubmit} className="flex flex-col gap-2" noValidate>
        <label htmlFor="cep" className="text-sm font-bold">
          Calcular frete
        </label>
        <div className="flex gap-2">
          <input
            id="cep"
            name="cep"
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="00000-000"
            value={cep}
            onChange={(e) => setCep(maskCep(e.target.value))}
            className="h-12 w-full min-w-0 border border-black bg-white px-3 text-base"
          />
          <Button type="submit" variant="secondary" disabled={loading}>
            {loading ? "…" : "OK"}
          </Button>
        </div>
      </form>
      <div aria-live="polite" className="text-sm">
        {loading && <p className="text-muted">Calculando…</p>}
        {!loading && current?.error && <p className="text-brand">{current.error}</p>}
        {!loading && current?.options?.length === 0 && <p>Nenhuma entrega disponível para este CEP. Confira os números.</p>}
        {!loading && current?.options && current.options.length > 0 && (
          <ul className="flex flex-col gap-2">
            {current.options.map((o) => (
              <li key={o.id} className="flex items-baseline justify-between gap-4">
                <span>
                  {[o.company, o.name].filter(Boolean).join(" ")}
                  <span className="block text-xs text-muted">
                    até {o.days} {o.days === 1 ? "dia útil" : "dias úteis"} após a postagem
                  </span>
                </span>
                <strong>{o.priceCents === 0 ? "Grátis" : formatPrice(o.priceCents)}</strong>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
