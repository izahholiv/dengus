"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useCart } from "@/lib/cart-store";
import { LAST_ORDER_KEY } from "@/lib/checkout";

const EVERY_MS = 8_000;
const MAX_CHECKS = 60;

/** Enquanto aguarda, confere o pagamento de tempos em tempos; pago, esvazia a sacola. */
export function OrderWatcher({ orderId, waiting, paid }: { orderId: string; waiting: boolean; paid: boolean }) {
  const router = useRouter();
  const clear = useCart((s) => s.clear);

  useEffect(() => {
    if (!paid || localStorage.getItem(LAST_ORDER_KEY) !== orderId) return;
    localStorage.removeItem(LAST_ORDER_KEY);
    clear();
  }, [paid, orderId, clear]);

  useEffect(() => {
    if (!waiting) return;
    let checks = 0;
    const timer = setInterval(() => {
      if (document.hidden) return;
      if (++checks > MAX_CHECKS) clearInterval(timer);
      else router.refresh();
    }, EVERY_MS);
    return () => clearInterval(timer);
  }, [waiting, router]);

  return null;
}
