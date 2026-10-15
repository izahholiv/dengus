import Link from "next/link";
import { SafeImage } from "@/components/ui/SafeImage";
import { Container } from "@/components/ui/Container";

const titleSize = "text-[clamp(3rem,9vw,6.5rem)] leading-[0.95] font-bold tracking-[-0.04em] uppercase";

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
      <SafeImage
        src="/images/gemeas.png"
        alt="Duas modelos vestindo a camiseta oversized preta da Dengus"
        fill
        preload
        sizes="100vw"
        className="object-cover object-right"
      />
      {/* Gradiente escuro leve no mobile, atrás do texto */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-r from-black/45 via-black/15 to-transparent md:bg-none"
      />

      <Container className="relative flex h-full flex-col justify-center pt-[76px]">
        <h1 id="hero-title" className={titleSize}>
          <Rise step={0} className="text-white">Drop 1</Rise>
          <Rise step={1} className="text-white">Seja sem</Rise>
          <Rise step={2} className="text-brand">Permissão</Rise>
        </h1>
        <Rise
          step={3}
          className="mt-5 text-[clamp(1.5rem,4.5vw,3.4rem)] leading-none font-bold tracking-[-0.05em] text-black uppercase md:mt-8"
        >
          10% OFF na primeira compra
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
