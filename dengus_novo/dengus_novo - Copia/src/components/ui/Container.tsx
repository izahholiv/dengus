import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Largura máxima de 1280 px, com 16 px de respiro no mobile e 32 px no desktop. */
export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-[1280px] px-4 md:px-8", className)} {...props} />;
}
