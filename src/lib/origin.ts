import "server-only";
import { headers } from "next/headers";

/** Endereço do site que fez o pedido (localhost no seu PC, onrender.com no ar). */
export async function origin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? (host?.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
