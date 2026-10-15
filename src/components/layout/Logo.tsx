import { SafeImage } from "@/components/ui/SafeImage";
import { cn } from "@/lib/cn";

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
  // Proporção aproximada usada só para reservar espaço; o CSS respeita a proporção real.
  const h = height ?? Math.round((width ?? 112) * 0.75);
  const w = width ?? h * 2;
  return (
    <SafeImage
      src="/images/logo.png"
      alt="Dengus"
      width={w}
      height={h}
      preload={preload}
      className={cn("max-w-full object-contain", inverted && "brightness-0 invert", className)}
      style={width ? { width, height: "auto" } : { height, width: "auto" }}
    />
  );
}
