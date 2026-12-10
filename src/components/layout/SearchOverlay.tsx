"use client";

import { Search, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Container } from "@/components/ui/Container";
import { Price } from "@/components/ui/Price";
import { searchByName, type SearchItem } from "@/lib/search";
import { useFocusTrap } from "@/lib/use-focus-trap";

type Props = {
  onClose: () => void;
  onNavigate: () => void;
};

export function SearchOverlay({ onClose, onNavigate }: Props) {
  const [query, setQuery] = useState("");
  const onCloseRef = useRef(onClose);
  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(panelRef, true);
  const [catalog, setCatalog] = useState<SearchItem[] | null>(null);
  const results = searchByName(catalog ?? [], query);
  const hasQuery = query.trim().length > 0;

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  // Carrega a lista de produtos quando a busca abre.
  useEffect(() => {
    let active = true;
    fetch("/api/produtos")
      .then((r) => (r.ok ? r.json() : []))
      .then((items: SearchItem[]) => active && setCatalog(items))
      .catch(() => active && setCatalog([]));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="fixed inset-0 z-[100]">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 animate-fade-in bg-black/50" />

      <div
        ref={panelRef}
        id="search-overlay"
        role="dialog"
        aria-modal="true"
        aria-label="Buscar produtos"
        className="absolute inset-x-0 top-0 max-h-dvh overflow-y-auto bg-white animate-slide-down"
      >
        <Container>
          <form
            role="search"
            onSubmit={(e) => e.preventDefault()}
            className="flex h-[76px] items-center gap-3 border-b border-line"
          >
            <Search size={22} strokeWidth={1.5} aria-hidden="true" className="shrink-0" />
            <label htmlFor="search-input" className="sr-only">
              Buscar produtos
            </label>
            <input
              id="search-input"
              type="search"
              autoFocus
              autoComplete="off"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar camisetas..."
              className="h-full min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:appearance-none"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar busca"
              className="-mr-2 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center"
            >
              <X size={24} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </form>

          <div aria-live="polite" className="py-2 empty:py-0">
            {hasQuery && catalog === null && <p className="py-6 text-muted">Buscando…</p>}
            {hasQuery && catalog !== null && results.length === 0 && (
              <p className="py-6 text-muted">Nada encontrado para &lsquo;{query.trim()}&rsquo;</p>
            )}
            {results.length > 0 && (
              <ul>
                {results.map((product) => (
                  <li key={product.slug} className="border-b border-line last:border-b-0">
                    <Link
                      href={`/produto/${product.slug}`}
                      onClick={onNavigate}
                      className="group flex items-center gap-4 py-3"
                    >
                      <span className="relative block aspect-[6/5] w-20 shrink-0 bg-photo">
                        <Image
                          src={product.image}
                          alt=""
                          fill
                          sizes="80px"
                          className="object-contain mix-blend-multiply"
                        />
                      </span>
                      <span className="flex flex-col">
                        <span className="uppercase group-hover:underline">{product.name}</span>
                        <Price cents={product.priceCents} className="font-bold" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Container>
      </div>
    </div>
  );
}
