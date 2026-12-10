"use client";

import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useState, type ComponentProps, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/cn";

const inputClasses =
  "h-12 w-full border border-black bg-white px-4 text-base outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2";

/** Moldura das páginas de conta: título, subtítulo e o formulário numa coluna estreita. */
export function AuthShell({ title, subtitle, children }: { title: string; subtitle?: ReactNode; children: ReactNode }) {
  return (
    <Container className="flex flex-1 flex-col py-10 md:py-16">
      <div className="mx-auto w-full max-w-md">
        <h1 className="heading text-4xl md:text-5xl">{title}</h1>
        {subtitle && <p className="mt-3 text-[15px] text-muted">{subtitle}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </Container>
  );
}

type FieldProps = Omit<ComponentProps<"input">, "id"> & { label: string; name: string; hint?: string };

export function Field({ label, name, hint, className, type = "text", ...input }: FieldProps) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  const id = `campo-${name}`;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="text-sm font-bold tracking-wide uppercase">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={isPassword && show ? "text" : type}
          aria-describedby={hint ? `${id}-dica` : undefined}
          className={cn(inputClasses, isPassword && "pr-12")}
          {...input}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? "Esconder senha" : "Mostrar senha"}
            aria-pressed={show}
            className="absolute inset-y-0 right-0 flex w-12 cursor-pointer items-center justify-center text-muted hover:text-black"
          >
            {show ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
          </button>
        )}
      </div>
      {hint && (
        <p id={`${id}-dica`} className="text-xs text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

export function SubmitButton({ children, pendingText }: { children: ReactNode; pendingText: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" fullWidth disabled={pending} aria-disabled={pending}>
      {pending ? pendingText : children}
    </Button>
  );
}

/** Mensagem de erro (vermelha) ou de sucesso (verde), anunciada para leitores de tela. */
export function FormMessage({ error, success }: { error?: string; success?: string }) {
  if (!error && !success) return null;
  return (
    <p
      role={error ? "alert" : "status"}
      className={cn(
        "border-l-4 px-4 py-3 text-[15px]",
        error ? "border-brand bg-brand/5 text-brand" : "border-green-700 bg-green-50 text-green-900",
      )}
    >
      {error ?? success}
    </p>
  );
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="font-bold underline underline-offset-4 hover:text-brand">
      {children}
    </Link>
  );
}
