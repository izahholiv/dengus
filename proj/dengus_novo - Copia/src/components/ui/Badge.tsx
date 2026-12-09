import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Props = {
  tone?: "brand" | "black";
  className?: string;
  children: ReactNode;
};

export function Badge({ tone = "brand", className, children }: Props) {
  return (
    <span
      className={cn(
        "inline-block px-2 py-1.5 text-[13px] leading-none font-bold text-white uppercase",
        tone === "brand" ? "bg-brand" : "bg-black",
        className,
      )}
    >
      {children}
    </span>
  );
}
