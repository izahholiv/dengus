import { formatPrice } from "@/lib/format";
import { site } from "@/lib/site";

const messages = [
  `Frete grátis acima de ${formatPrice(site.promo.freeShippingCents)}`,
  `Em até ${site.promo.installments}x sem juros`,
];

// Repetições suficientes para cobrir telas largas; o trilho é duplicado para o loop não ter emenda.
const items = Array.from({ length: 4 }, () => messages).flat();

function Group({ hidden }: { hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {items.map((text, i) => (
        <li key={i} className="px-6 whitespace-nowrap md:px-8">
          {text}
        </li>
      ))}
    </ul>
  );
}

/** Faixa vermelha com os avisos rolando em loop (CSS). Para com prefers-reduced-motion. */
export function AnnouncementBar() {
  return (
    <section
      aria-label="Avisos"
      className="flex h-[26px] items-center overflow-hidden bg-brand text-[13px] leading-none font-bold text-white uppercase"
    >
      <div className="flex w-max animate-marquee motion-reduce:animate-none">
        <Group />
        <Group hidden />
      </div>
    </section>
  );
}
