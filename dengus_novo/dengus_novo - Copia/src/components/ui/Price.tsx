import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";

type Props = {
  cents: number;
  className?: string;
};

/** Exibe centavos como "R$ 129,00". */
export function Price({ cents, className }: Props) {
  return <span className={cn("tabular-nums", className)}>{formatPrice(cents)}</span>;
}
