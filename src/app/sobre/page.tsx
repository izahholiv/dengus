import type { Metadata } from "next";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Sobre",
  description:
    "A Dengus une qualidade e criatividade, transformando ideias em peças que carregam identidade e personalidade.",
};

export default function AboutPage() {
  return (
    <Container className="py-10 md:py-16">
      <h1 className="heading mb-10 text-5xl md:mb-14 md:text-7xl">Sobre a Dengus</h1>
      <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2 md:gap-16">
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-photo">
          <Image
            src="/images/meio.jpg"
            alt="Modelo vestindo a camiseta oversized preta da Dengus"
            fill
            preload
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover object-[center_top]"
          />
        </div>
        <div className="flex max-w-xl flex-col gap-5 text-base md:text-lg">
          <p>
            Criada por um jovem paulista, a Dengus nasceu muito antes de chegar ao mundo, em outubro de 2026. São
            ideias que existiam há tempos e que, finalmente, encontraram sua forma de se expressar por meio da moda.
          </p>
          <p>
            A Dengus surge com o propósito de unir qualidade e criatividade, transformando ideias em peças que
            carregam identidade e personalidade.
          </p>
          <p>
            Acreditamos que cada pessoa tem uma história única para contar. Assim como construímos a nossa, queremos
            que cada um tenha a liberdade de construir a sua, expressando quem é através daquilo que veste, sem pedir
            permissão para existir.
          </p>
          <p className="heading text-3xl md:text-4xl">
            Seja você. Seja sem permissão. Seja Dengus.
          </p>
          <div className="mt-4">
            <Button href="/loja">Ver o Drop 1</Button>
          </div>
        </div>
      </div>
    </Container>
  );
}
