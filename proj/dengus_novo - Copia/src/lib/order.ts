import type { CartLine } from "./cart-store";
import { formatPrice } from "./format";

/** Mensagem do pedido enviada pelo WhatsApp (uma linha por item, com o total da linha). */
export function buildOrderMessage(lines: CartLine[]): string {
  const subtotal = lines.reduce((sum, l) => sum + l.quantity * l.priceCents, 0);
  return [
    "Olá! Quero fazer este pedido na Dengus:",
    ...lines.map(
      (l) => `- ${l.quantity}x ${l.name} (${l.colorLabel} / ${l.size}) ${formatPrice(l.quantity * l.priceCents)}`,
    ),
    `Subtotal: ${formatPrice(subtotal)}`,
  ].join("\n");
}
