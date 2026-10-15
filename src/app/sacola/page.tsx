import type { Metadata } from "next";
import { CartView } from "@/components/cart/CartView";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Sacola",
  robots: { index: false },
};

export default function CartPage() {
  return (
    <Container className="py-10 md:py-16">
      <h1 className="heading mb-8 text-4xl md:text-6xl">Sua sacola</h1>
      <CartView />
    </Container>
  );
}
