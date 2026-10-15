"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { cn } from "@/lib/cn";

type Props = Omit<ImageProps, "src" | "alt"> & {
  /** Um caminho ou uma lista de caminhos alternativos, tentados em ordem. */
  src: string | readonly string[];
  alt: string;
};

/**
 * next/image que tenta cada caminho em ordem e, se nenhum carregar,
 * mostra um retângulo cinza #EEEEEE no lugar (nada quebra sem as fotos).
 */
export function SafeImage({ src, alt, className, fill, width, height, style, ...rest }: Props) {
  const sources = typeof src === "string" ? [src] : src;
  const key = sources.join("|");
  const [failed, setFailed] = useState({ key, count: 0 });
  const index = failed.key === key ? failed.count : 0;
  const current = sources[index];

  if (current === undefined) {
    // Sem foto: retângulo cinza do mesmo tamanho (dimensões "auto" caem para width/height).
    const box = fill
      ? style
      : {
          ...style,
          width: typeof style?.width === "number" ? style.width : Number(width) || undefined,
          height: typeof style?.height === "number" ? style.height : Number(height) || undefined,
        };
    return (
      <span
        role="img"
        aria-label={alt}
        className={cn("block bg-photo", fill && "absolute inset-0", className)}
        style={box}
      />
    );
  }

  return (
    <Image
      key={current}
      src={current}
      alt={alt}
      fill={fill}
      width={width}
      height={height}
      style={style}
      className={className}
      onError={() => setFailed({ key, count: index + 1 })}
      {...rest}
    />
  );
}
