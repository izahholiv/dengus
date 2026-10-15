"use client";

// Painel temporário (Fase 2) — removido na Fase 4.
import { useState } from "react";
import { products, searchProducts } from "@/data/products";
import { selectCount, selectSubtotal, useCart, useMounted } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";
import { whatsappLink } from "@/lib/site";
import { totalStock, variantStock } from "@/types/product";

export function DataCheck() {
  const mounted = useMounted();
  const count = useCart(selectCount);
  const subtotal = useCart(selectSubtotal);
  const lines = useCart((s) => s.lines);
  const addLine = useCart((s) => s.addLine);
  const clear = useCart((s) => s.clear);
  const [q, setQ] = useState("oversized");
  const p = products[0];

  return (
    <section className="flex flex-col gap-2 border border-line p-4" data-testid="datacheck">
      <p>Estoque total 001: {totalStock(p)} · preta/GG: {variantStock(p, "preta", "GG")}</p>
      <input aria-label="busca" value={q} onChange={(e) => setQ(e.target.value)} className="border p-1" />
      <p data-testid="search">{searchProducts(q).map((r) => r.slug).join(", ") || "nada"}</p>
      <button
        type="button"
        className="border p-1"
        onClick={() =>
          addLine({
            slug: p.slug,
            name: p.name,
            color: "preta",
            colorLabel: "Preta",
            size: "GG",
            priceCents: p.priceCents,
            image: p.colors[0].image,
            maxStock: variantStock(p, "preta", "GG"),
          })
        }
      >
        add 001 preta GG
      </button>
      <button type="button" className="border p-1" onClick={clear}>
        limpar
      </button>
      <p data-testid="cart">
        {mounted ? `itens: ${count} · subtotal: ${formatPrice(subtotal)} · linhas: ${lines.map((l) => `${l.id}x${l.quantity}`).join(",")}` : "…"}
      </p>
      <p className="break-all text-xs">{whatsappLink("Olá! Vim pelo site da Dengus.")}</p>
    </section>
  );
}
