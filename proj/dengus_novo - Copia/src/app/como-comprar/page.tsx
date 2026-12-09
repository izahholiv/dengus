import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Como comprar",
  description: "Passo a passo para comprar na Dengus: escolha a peça, monte a sacola e finalize pelo WhatsApp.",
};

const steps = [
  { title: "Escolha a peça", text: "Navegue pelo Drop 1 e escolha o modelo, a cor e o tamanho." },
  { title: "Adicione à sacola", text: "Coloque na sacola quantas peças quiser, respeitando o estoque." },
  { title: "Finalize pelo WhatsApp", text: "Na sacola, toque em finalizar: o pedido chega pronto na nossa conversa." },
  { title: "Combine frete e pagamento", text: "A gente calcula o frete, confirma o prazo e envia as formas de pagamento." },
];

export default function HowToBuyPage() {
  return (
    <Container className="py-10 md:py-16">
      <h1 className="heading mb-10 text-5xl md:mb-14 md:text-7xl">Como comprar</h1>
      <ol className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, i) => (
          <li key={step.title} className="flex flex-col gap-2 border-t-2 border-black pt-4">
            <span className="heading text-5xl text-brand" aria-hidden="true">
              {i + 1}
            </span>
            <h2 className="font-bold uppercase">{step.title}</h2>
            <p className="text-[15px] text-muted">{step.text}</p>
          </li>
        ))}
      </ol>
      <div className="mt-12">
        <Button href="/loja">Ver camisetas</Button>
      </div>
    </Container>
  );
}
