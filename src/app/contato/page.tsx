import { ChevronDown, Clock, Mail } from "lucide-react";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { InstagramIcon, WhatsAppIcon } from "@/components/icons/BrandIcons";
import { Container } from "@/components/ui/Container";
import { site, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contato",
  description: "Fale com a Dengus por e-mail, WhatsApp ou Instagram. Tire suas dúvidas sobre prazo, pagamento e tamanhos.",
};

// TODO: revisar os textos do FAQ (rascunho).
const faq = [
  {
    q: "Prazo de entrega",
    a: "O prazo depende do seu CEP e da opção de entrega: calcule na sacola antes de comprar. Postamos em até 2 dias úteis após a confirmação do pagamento.",
  },
  {
    q: "Formas de pagamento",
    a: `Pix ou cartão de crédito em até ${site.promo.installments}x sem juros. O pagamento é feito no ambiente seguro do Mercado Pago.`,
  },
  {
    q: "Tamanhos",
    a: "As camisetas têm modelagem oversized e unissex. Se estiver em dúvida entre dois tamanhos, consulte a tabela de medidas na página do produto ou chame a gente.",
  },
];

function ContactCard({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border border-line p-6">
      <span className="text-brand">{icon}</span>
      <h2 className="text-xs font-bold tracking-[0.35em] uppercase">{title}</h2>
      <div className="flex flex-1 flex-col items-start gap-3">{children}</div>
    </div>
  );
}

export default function ContactPage() {
  return (
    <Container className="py-10 md:py-16">
      <h1 className="heading mb-10 text-5xl md:mb-14 md:text-7xl">Contato</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ContactCard icon={<Mail size={24} strokeWidth={1.5} aria-hidden="true" />} title="E-mail">
          <a href={`mailto:${site.email}`} className="break-all underline underline-offset-4 hover:text-brand">
            {site.email}
          </a>
        </ContactCard>
        <ContactCard icon={<WhatsAppIcon size={24} />} title="WhatsApp">
          <p>{site.whatsapp.display}</p>
          <a
            href={whatsappLink("Olá! Vim pelo site da Dengus.")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto inline-flex min-h-11 items-center gap-2 bg-whatsapp px-4 text-sm font-bold text-black uppercase transition-opacity hover:opacity-90"
          >
            <WhatsAppIcon size={18} /> Chamar no WhatsApp
          </a>
        </ContactCard>
        <ContactCard icon={<InstagramIcon size={24} />} title="Instagram">
          <a
            href={site.instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4 hover:text-brand"
          >
            {site.instagram.handle}
          </a>
        </ContactCard>
        <ContactCard icon={<Clock size={24} strokeWidth={1.5} aria-hidden="true" />} title="Atendimento">
          <p>{site.hours}</p>
        </ContactCard>
      </div>

      <section id="duvidas" aria-labelledby="duvidas-title" className="scroll-mt-24 pt-16 md:pt-24">
        <h2 id="duvidas-title" className="heading mb-8 text-3xl md:text-5xl">
          Dúvidas frequentes
        </h2>
        <div className="max-w-3xl border-t border-line">
          {faq.map((item, i) => (
            <details key={item.q} className="group border-b border-line" open={i === 0}>
              <summary className="flex items-center justify-between py-5 font-bold uppercase">
                {item.q}
                <ChevronDown
                  size={20}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="shrink-0 transition-transform duration-200 group-open:rotate-180"
                />
              </summary>
              <p className="pb-5 text-[15px] leading-relaxed">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </Container>
  );
}
