import { cn } from "@/lib/cn";

export type DotColor = {
  slug: string;
  label: string;
  swatch: string;
};

type Props = {
  colors: readonly DotColor[];
  selected?: string;
  /** Sem onSelect, as bolinhas são só indicativas (não clicáveis). */
  onSelect?: (slug: string) => void;
  /** Diâmetro da bolinha em px. */
  size?: number;
  /** Cores sem estoque: ficam apagadas e riscadas. */
  soldOut?: readonly string[];
  label?: string;
  className?: string;
};

export function ColorDots({
  colors,
  selected,
  onSelect,
  size = 16,
  soldOut = [],
  label = "Cores disponíveis",
  className,
}: Props) {
  return (
    <div
      role={onSelect ? "radiogroup" : "list"}
      aria-label={label}
      className={cn("-mx-1 flex items-center", className)}
    >
      {colors.map((color) => {
        const isSelected = color.slug === selected;
        const isSoldOut = soldOut.includes(color.slug);
        const dot = (
          <span
            aria-hidden="true"
            className={cn(
              "relative block overflow-hidden rounded-full border border-[#c8c8c8]",
              isSelected && "ring-1 ring-black ring-offset-2",
              isSoldOut && "opacity-35",
            )}
            style={{ width: size, height: size, backgroundColor: color.swatch }}
          >
            {isSoldOut && (
              <span className="absolute top-1/2 left-1/2 h-px w-[140%] -translate-x-1/2 -translate-y-1/2 -rotate-45 bg-black" />
            )}
          </span>
        );

        if (!onSelect) {
          return (
            <span key={color.slug} role="listitem" aria-label={color.label} className="p-1">
              {dot}
            </span>
          );
        }

        return (
          <button
            key={color.slug}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={isSoldOut ? `${color.label} (esgotada)` : color.label}
            title={color.label}
            onClick={() => onSelect(color.slug)}
            className="cursor-pointer rounded-full p-1"
          >
            {dot}
          </button>
        );
      })}
    </div>
  );
}
