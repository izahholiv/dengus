import type { Metadata } from "next";
import { WhatsAppIcon } from "@/components/icons/BrandIcons";
import { Container } from "@/components/ui/Container";
import { whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Trocas e devoluções",
  description: "Primeira troca grátis em até 7 dias após o recebimento. Veja como trocar ou devolver sua peça Dengus.",
};

// TODO: revisar o texto da política de trocas (rascunho).
export default function ReturnsPage() {
  return (
    <Container className="py-10 md:py-16">
      <h1 className="heading mb-10 text-5xl md:mb-14 md:text-7xl">Trocas e devoluções</h1>
      <div className="flex max-w-3xl flex-col gap-8 text-[15px] leading-relaxed md:text-base">
        <section aria-labelledby="trocas-title">
          <h2 id="trocas-title" className="mb-3 font-bold uppercase">
            Trocas
          </h2>
          <p>
            Primeira troca grátis em até 7 dias após o recebimento. A peça precisa estar sem uso, com etiqueta.
          </p>
        </section>
        <section aria-labelledby="devolucoes-title">
          <h2 id="devolucoes-title" className="mb-3 font-bold uppercase">
            Devoluções
          </h2>
          <p>Para devoluções, fale com a gente no WhatsApp em até 7 dias (direito de arrependimento).</p>
        </section>
        <div>
          <a
            href={whatsappLink("Olá! Quero fazer uma troca ou devolução.")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 bg-whatsapp px-4 text-sm font-bold text-black uppercase transition-opacity hover:opacity-90"
          >
            <WhatsAppIcon size={18} /> Chamar no WhatsApp
          </a>
        </div>
      </div>
    </Container>
  );
}
