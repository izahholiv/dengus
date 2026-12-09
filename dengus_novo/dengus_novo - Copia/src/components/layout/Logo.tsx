import Image from "next/image";
import { cn } from "@/lib/cn";

/*
 * Arquivos do logo em public/images/. Quando logo.svg e logo-branco.svg forem
 * adicionados, troque só os caminhos abaixo (o SVG fica nítido em qualquer tamanho).
 */
const sources = {
  black: "/images/logo.png",
  white: "/images/logo-branco.png",
};

/** Proporção real do arquivo (2977x1927). */
const ratio = 1927 / 2977;

type Props = {
  /** Altura em px (a largura acompanha a proporção da imagem)… */
  height?: number;
  /** …ou largura em px (a altura acompanha). */
  width?: number;
  /** Logo em branco, para fundos vermelhos. */
  inverted?: boolean;
  preload?: boolean;
  className?: string;
};

export function Logo({ height, width, inverted, preload, className }: Props) {
  const w = width ?? Math.round((height ?? 56) / ratio);
  const h = height ?? Math.round(w * ratio);
  return (
    <Image
      src={inverted ? sources.white : sources.black}
      alt="Dengus"
      width={w}
      height={h}
      preload={preload}
      className={cn("max-w-full object-contain", className)}
      style={width ? { width, height: "auto" } : { height, width: "auto" }}
    />
  );
}
