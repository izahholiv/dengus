"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { InstagramIcon, TikTokIcon, WhatsAppIcon } from "@/components/icons/BrandIcons";
import { cn } from "@/lib/cn";
import { useFocusTrap } from "@/lib/use-focus-trap";
import { nav, site, whatsappLink } from "@/lib/site";
import { Logo } from "./Logo";

type Props = {
  open: boolean;
  /** Fechar pelo X, pelo fundo ou pelo Esc (devolve o foco ao botão do menu). */
  onClose: () => void;
  /** Fechar ao clicar num link. */
  onNavigate: () => void;
  pathname: string;
  cartCount: number;
};

/*
 * O painel funciona em TODOS os tamanhos de tela: nenhuma classe responsiva
 * esconde o drawer. Fechado, ele sai da tela com translateX e fica inert.
 */
export function MenuDrawer({ open, onClose, onNavigate, pathname, cartCount }: Props) {
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const onCloseRef = useRef(onClose);
  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(panelRef, open);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;

    const { overflow, paddingRight } = document.body.style;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", onKey);
    firstLinkRef.current?.focus({ preventScroll: true });

    return () => {
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) => !href.includes("#") && href === pathname;

  return (
    <div className={cn("fixed inset-0 z-[100]", !open && "pointer-events-none")} inert={!open}>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          "absolute inset-0 bg-black/50 transition-opacity duration-[250ms]",
          open ? "opacity-100" : "opacity-0",
        )}
      />

      <div
        ref={panelRef}
        id="menu-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={cn(
          "absolute inset-y-0 left-0 flex w-full flex-col overflow-y-auto bg-white duration-[250ms] ease-out md:w-[400px]",
          // Ao abrir, fica visível na hora (para o foco funcionar); ao fechar, some só depois do slide.
          open
            ? "visible translate-x-0 transition-transform"
            : "invisible -translate-x-full transition-[transform,visibility]",
        )}
      >
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-line px-4 md:px-6">
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar menu"
            className="-ml-2 flex h-11 w-11 cursor-pointer items-center justify-center"
          >
            <X size={24} strokeWidth={1.5} aria-hidden="true" />
          </button>
          <Link href="/" onClick={onNavigate} aria-label="Dengus — página inicial">
            <Logo height={48} />
          </Link>
          <span className="w-11" aria-hidden="true" />
        </div>

        <nav aria-label="Principal" className="px-4 md:px-6">
          <ul>
            {nav.map((item, i) => (
              <li key={item.href} className="border-b border-line">
                <Link
                  ref={i === 0 ? firstLinkRef : undefined}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "heading block py-5 text-[28px] transition-colors hover:text-brand",
                    isActive(item.href) ? "text-brand" : "text-black",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <ul className="flex flex-col gap-3 py-6 text-sm font-bold tracking-wide text-brand uppercase">
            <li>
              <Link
                href="/conta"
                onClick={onNavigate}
                aria-current={pathname === "/conta" ? "page" : undefined}
                className="hover:underline"
              >
                Minha conta
              </Link>
            </li>
            <li>
              <Link
                href="/sacola"
                onClick={onNavigate}
                aria-current={pathname === "/sacola" ? "page" : undefined}
                className="hover:underline"
              >
                Sacola ({cartCount})
              </Link>
            </li>
          </ul>
        </nav>

        <div className="mt-auto flex flex-col gap-2 border-t border-line px-4 py-6 text-[13px] text-muted md:px-6">
          <a href={`mailto:${site.email}`} className="hover:text-black">
            {site.email}
          </a>
          <a
            href={whatsappLink("Olá! Vim pelo site da Dengus.")}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 hover:text-black"
          >
            <WhatsAppIcon size={14} /> {site.whatsapp.display}
          </a>
          <a
            href={site.instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 hover:text-black"
          >
            <InstagramIcon size={14} /> {site.instagram.handle}
          </a>
          <a
            href={site.tiktok.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 hover:text-black"
          >
            <TikTokIcon size={14} /> {site.tiktok.handle}
          </a>
        </div>
      </div>
    </div>
  );
}
