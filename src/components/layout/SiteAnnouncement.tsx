"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Mostra a faixa no topo das páginas internas; na home ela fica logo abaixo do hero. */
export function SiteAnnouncement({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/") return null;
  return children;
}
