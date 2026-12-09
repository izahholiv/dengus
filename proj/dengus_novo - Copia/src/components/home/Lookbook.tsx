import Image from "next/image";

const photos = [
  { src: "/images/primeira.jpg", alt: "Duas modelos com camisetas Dengus em uma garagem" },
  { src: "/images/meio.jpg", alt: "Modelo vestindo a camiseta oversized preta da Dengus" },
  { src: "/images/fim.jpg", alt: "Três modelos com camisetas Dengus sentados em uma escada" },
];

/** Três fotos lado a lado; no mobile vira carrossel com scroll-snap. */
export function Lookbook() {
  return (
    <section aria-label="Lookbook do Drop 1" className="pb-2">
      <ul
        tabIndex={0}
        aria-label="Fotos do lookbook (role para o lado no celular)"
        className="flex snap-x snap-mandatory gap-2 overflow-x-auto px-2 [scrollbar-width:none] md:grid md:grid-cols-3 md:overflow-visible [&::-webkit-scrollbar]:hidden"
      >
        {photos.map((photo) => (
          <li
            key={photo.src}
            className="relative h-[520px] w-[85%] shrink-0 snap-center overflow-hidden bg-photo md:h-[650px] md:w-auto"
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(min-width: 768px) 33vw, 85vw"
              className="object-cover object-[center_top]"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
