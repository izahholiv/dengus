import type { Metadata } from "next";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Sobre",
  description: "Dengus nasceu de uma ideia simples: você não precisa de permissão pra ser quem é.",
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
          <p className="heading text-3xl md:text-4xl">A gente não pediu autorização pra existir.</p>
          <p>
            Dengus nasceu de uma ideia simples: você não precisa de permissão pra ser quem é. Nem pra se vestir do
            jeito que quer. Cada drop é uma tiragem limitada, pensada no detalhe, feita pra durar e pra andar com
            você, não pra ficar guardada.
          </p>
          <p className="font-bold">Sem pose, sem grito. Só atitude no tom certo.</p>
          <div className="mt-4">
            <Button href="/loja">Ver o Drop 1</Button>
          </div>
        </div>
      </div>
    </Container>
  );
}
