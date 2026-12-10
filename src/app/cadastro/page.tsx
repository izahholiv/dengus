import type { Metadata } from "next";
import { SignUpForm } from "@/components/auth/AuthForms";
import { AuthShell } from "@/components/auth/FormParts";

export const metadata: Metadata = {
  title: "Criar conta",
  robots: { index: false },
};

export default function SignUpPage() {
  return (
    <AuthShell title="Criar conta" subtitle="Não é obrigatório para comprar, mas facilita acompanhar seus pedidos.">
      <SignUpForm />
    </AuthShell>
  );
}
