import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Página não encontrada",
};

export default function NotFound() {
  return (
    <Container className="flex flex-1 flex-col items-start justify-center gap-6 py-20 md:py-32">
      <p className="heading text-[clamp(6rem,22vw,14rem)] text-brand">404</p>
      <h1 className="heading text-3xl md:text-5xl">Essa página saiu de circulação</h1>
      <Button href="/">Voltar pro início</Button>
    </Container>
  );
}
