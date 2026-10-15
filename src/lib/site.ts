export const site = {
  // TODO: trocar pelo domínio definitivo (usado nas URLs absolutas do Open Graph).
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  name: "Dengus",
  manifesto: "Seja sem permissão",
  email: "denguscompany@gmail.com",
  whatsapp: {
    display: "(11) 97998-0903",
    number: "5511979980903",
  },
  instagram: {
    url: "https://www.instagram.com/dengusco/",
    handle: "@dengusco",
  },
  tiktok: {
    // TODO: trocar pela URL do perfil da Dengus no TikTok.
    url: "https://www.tiktok.com/",
    handle: "TikTok",
  },
  hours: "Segunda à sexta, 08h - 18h",
  promo: {
    freeShippingCents: 49900,
    installments: 2,
    firstPurchase: "10% OFF na primeira compra",
  },
} as const;

export type NavItem = {
  label: string;
  href: string;
};

export const nav: NavItem[] = [
  { label: "Início", href: "/" },
  { label: "Loja", href: "/loja" },
  { label: "Drop 1", href: "/#drop" },
  { label: "Sobre", href: "/sobre" },
  { label: "Contato", href: "/contato" },
];

/** Monta o link do WhatsApp da Dengus com a mensagem já preenchida. */
export function whatsappLink(message: string): string {
  return `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(message)}`;
}
