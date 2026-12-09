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
    url: "https://www.tiktok.com/@dengusco?_r=1&_t=ZS-9C4LyrOY3i4",
    handle: "@dengusco",
  },
  hours: "Segunda à sexta, 08h - 18h",
  promo: {
    freeShippingCents: 38700,
    installments: 3,
    firstPurchase: "5% OFF na primeira compra",
  },
} as const;

export type NavItem = {
  label: string;
  href: string;
};

export const nav: NavItem[] = [
  // Por enquanto só vendemos camisetas. Quando entrarem novas categorias, adicione aqui.
  { label: "Camisetas", href: "/loja" },
];

/** Monta o link do WhatsApp da Dengus com a mensagem já preenchida. */
export function whatsappLink(message: string): string {
  return `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(message)}`;
}
