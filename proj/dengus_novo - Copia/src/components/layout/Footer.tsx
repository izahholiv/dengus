import Image from "next/image";
import Link from "next/link";
import { InstagramIcon, TikTokIcon } from "@/components/icons/BrandIcons";
import { Container } from "@/components/ui/Container";
import { site } from "@/lib/site";
import { Logo } from "./Logo";

const institutional = [
  { label: "Quem somos", href: "/sobre" },
  { label: "Como comprar", href: "/como-comprar" },
  { label: "Política de privacidade", href: "/privacidade" },
  { label: "Trocas e devoluções", href: "/trocas-e-devolucoes" },
  { label: "Sua conta", href: "/conta" },
  { label: "Pedidos", href: "/conta" },
];

const payments = [
  { name: "Elo", src: "/payments/elo.svg", width: 44 },
  { name: "Visa", src: "/payments/visa.svg", width: 48 },
  { name: "Mastercard", src: "/payments/mastercard.svg", width: 32 },
  { name: "Pix", src: "/payments/pix.svg", width: 40 },
];

const columnTitle = "mb-4 text-xs font-bold tracking-[0.35em] uppercase";
const footerLink = "text-[13px] uppercase underline-offset-2 hover:underline";

export function Footer() {
  return (
    <footer className="bg-brand py-14 text-white md:py-20 [&_:focus-visible]:outline-white">
      <Container>
        <div className="grid grid-cols-1 gap-12 text-center md:grid-cols-[1.4fr_1fr_1fr_1.2fr] md:gap-8 md:text-left">
          <div className="flex justify-center md:justify-start">
            <Link href="/" aria-label="Dengus — página inicial" className="block">
              <Logo width={300} inverted />
            </Link>
          </div>

          <nav aria-labelledby="footer-institucional">
            <h2 id="footer-institucional" className={columnTitle}>
              Institucional
            </h2>
            <ul className="flex flex-col gap-2">
              {institutional.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className={footerLink}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:text-center">
            <h2 className={columnTitle}>Redes sociais</h2>
            <ul className="flex justify-center gap-4">
              <li>
                <a
                  href={site.instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Instagram da Dengus (${site.instagram.handle})`}
                  className="block transition-opacity hover:opacity-80"
                >
                  <InstagramIcon size={24} />
                </a>
              </li>
              <li>
                <a
                  href={site.tiktok.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`TikTok da Dengus (${site.tiktok.handle})`}
                  className="block transition-opacity hover:opacity-80"
                >
                  <TikTokIcon size={24} />
                </a>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-10 md:items-end md:text-right">
            <div>
              <h2 className={columnTitle}>Atendimento</h2>
              <p className="text-[13px]">ATENDIMENTO DE SEGUNDA À SEXTA 08h - 18h</p>
              <a href={`mailto:${site.email}`} className="mt-2 inline-block text-[13px] underline-offset-2 hover:underline">
                {site.email}
              </a>
            </div>
            <div>
              <h2 className={columnTitle}>Pagamento</h2>
              <ul className="flex flex-wrap justify-center gap-2 md:justify-end">
                {payments.map((p) => (
                  <li key={p.name} className="flex h-8 items-center rounded bg-white px-2">
                    <Image src={p.src} alt={p.name} width={p.width} height={20} unoptimized className="h-5 w-auto" />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <p className="mt-14 text-center text-[10px] md:text-right">
          Copyright DENGUS LTDA - Todos os direitos reservados.
        </p>
      </Container>
    </footer>
  );
}
