import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/BrandIcons";
import { Container } from "@/components/ui/Container";
import { site, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Trocas e devoluções",
  description: "Para trocas e devoluções, entre em contato com a Dengus por WhatsApp ou e-mail.",
};

export default function ReturnsPage() {
  return (
    <Container className="py-10 md:py-16">
      <h1 className="heading mb-10 text-5xl md:mb-14 md:text-7xl">Trocas e devoluções</h1>
      <div className="flex max-w-3xl flex-col gap-8 text-[15px] leading-relaxed md:text-base">
        <p>Para trocas e devoluções, entre em contato conosco por WhatsApp ou e-mail.</p>
        <div className="flex flex-wrap gap-3">
          <a
            href={whatsappLink("Olá! Quero fazer uma troca ou devolução.")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 bg-whatsapp px-4 text-sm font-bold text-black uppercase transition-opacity hover:opacity-90"
          >
            <WhatsAppIcon size={18} /> Chamar no WhatsApp
          </a>
          <a
            href={`mailto:${site.email}?subject=${encodeURIComponent("Troca ou devolução")}`}
            className="inline-flex min-h-11 items-center gap-2 border border-black px-4 text-sm font-bold uppercase transition-colors hover:bg-black hover:text-white"
          >
            <Mail size={18} aria-hidden="true" /> {site.email}
          </a>
        </div>
      </div>
    </Container>
  );
}
