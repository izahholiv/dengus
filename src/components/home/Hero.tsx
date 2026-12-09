import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { site } from "@/lib/site";

const titleSize = "text-[clamp(2.5rem,7.5vw,5.5rem)] leading-[0.95] font-bold tracking-[-0.04em] uppercase";

/** Linhas que sobem com fade, em cascata. */
function Rise({ step, className, children }: { step: number; className?: string; children: React.ReactNode }) {
  return (
    <span className={`block animate-rise ${className ?? ""}`} style={{ animationDelay: `${120 + step * 110}ms` }}>
      {children}
    </span>
  );
}

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative h-[560px] overflow-hidden bg-photo md:h-[640px]">
      <Image
        src="/images/gemeas.jpg"
        alt="Gêmeas vestindo a camiseta oversized preta da Dengus"
        fill
        preload
        sizes="100vw"
        className="object-cover object-[right_center]"
      />
      {/* Mobile: gradiente escuro de baixo pra cima, atrás do texto. No desktop o texto fica sobre a parte clara da foto. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-t from-black/85 via-black/35 via-45% to-transparent to-70% md:bg-none"
      />

      <Container className="relative flex h-full flex-col justify-end pb-10 md:justify-center md:pt-[76px] md:pb-0">
        <h1 id="hero-title" className={`${titleSize} [text-shadow:0_2px_12px_rgb(0_0_0/0.35)] md:[text-shadow:none]`}>
          <Rise step={0} className="text-white">Drop 1</Rise>
          <Rise step={1} className="text-white">Seja sem</Rise>
          <Rise step={2} className="text-brand">Permissão</Rise>
        </h1>
        <Rise
          step={3}
          className="mt-5 text-[clamp(1.25rem,3.75vw,2.75rem)] leading-none font-bold tracking-[-0.05em] text-white uppercase md:mt-8 md:text-black"
        >
          {site.promo.firstPurchase}
        </Rise>
        <Rise step={4} className="mt-6 md:mt-10">
          <Link
            href="/loja"
            className="inline-block bg-brand px-5 py-3 text-lg leading-none font-bold text-white uppercase transition-colors hover:bg-brand-hover"
          >
            Comprar
          </Link>
        </Rise>
      </Container>
    </section>
  );
}
