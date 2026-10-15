"use client";

import { Menu, Search, ShoppingBag, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";
import { selectCount, useCart, useMounted } from "@/lib/cart-store";
import { Logo } from "./Logo";
import { MenuDrawer } from "./MenuDrawer";
import { SearchOverlay } from "./SearchOverlay";

const iconProps = { size: 22, strokeWidth: 1.5, "aria-hidden": true } as const;

function subscribeScroll(callback: () => void) {
  window.addEventListener("scroll", callback, { passive: true });
  return () => window.removeEventListener("scroll", callback);
}

function useScrolledPast(px: number) {
  return useSyncExternalStore(
    subscribeScroll,
    () => window.scrollY > px,
    () => false,
  );
}

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const scrolled = useScrolledPast(10);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const mounted = useMounted();
  const count = useCart(selectCount);
  const visibleCount = mounted ? count : 0;

  const transparent = isHome && !scrolled && !searchOpen;

  return (
    <>
      <header
        className={cn(
          "top-0 z-50 w-full transition-[background-color,border-color] duration-200",
          isHome ? "fixed inset-x-0" : "sticky",
          transparent ? "border-b border-transparent bg-transparent" : "border-b border-line bg-white",
        )}
      >
        <div className="grid h-[76px] grid-cols-[1fr_auto_1fr] items-center px-4 md:px-8">
          <div className="flex items-center gap-1 md:gap-5">
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="menu-drawer"
              aria-label="Abrir menu"
              className="-ml-2 flex h-11 cursor-pointer items-center gap-2 px-2 text-xs"
            >
              <Menu {...iconProps} />
              <span aria-hidden="true" className="sr-only md:not-sr-only">
                Menu
              </span>
            </button>
            <button
              ref={searchButtonRef}
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-expanded={searchOpen}
              aria-controls="search-overlay"
              aria-label="Pesquisar"
              className="flex h-11 cursor-pointer items-center gap-2 px-2 text-xs"
            >
              <Search {...iconProps} />
              <span aria-hidden="true" className="sr-only md:not-sr-only">
                Pesquisar
              </span>
            </button>
          </div>

          <Link href="/" aria-label="Dengus — página inicial" className="flex items-center justify-center">
            <Logo height={56} preload />
          </Link>

          <div className="flex items-center justify-end gap-1 md:gap-3">
            <Link
              href="/sacola"
              aria-label={visibleCount > 0 ? `Sacola, ${visibleCount} ${visibleCount === 1 ? "item" : "itens"}` : "Sacola"}
              className="relative flex h-11 w-11 items-center justify-center"
            >
              <ShoppingBag {...iconProps} />
              {visibleCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute top-1 right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand px-1 text-[10px] leading-none font-bold text-white"
                >
                  {visibleCount > 99 ? "99+" : visibleCount}
                </span>
              )}
            </Link>
            <Link href="/conta" aria-label="Minha conta" className="-mr-2 flex h-11 w-11 items-center justify-center">
              <User {...iconProps} />
            </Link>
          </div>
        </div>
      </header>

      <MenuDrawer
        open={menuOpen}
        onClose={() => {
          setMenuOpen(false);
          menuButtonRef.current?.focus({ preventScroll: true });
        }}
        onNavigate={() => setMenuOpen(false)}
        pathname={pathname}
        cartCount={visibleCount}
      />

      {searchOpen && (
        <SearchOverlay
          onClose={() => {
            setSearchOpen(false);
            searchButtonRef.current?.focus({ preventScroll: true });
          }}
          onNavigate={() => setSearchOpen(false)}
        />
      )}
    </>
  );
}

/** Versão estática exibida enquanto o Header resolve a URL (fallback do Suspense). */
export function HeaderFallback() {
  return <div className="h-[76px] border-b border-line bg-white" aria-hidden="true" />;
}
