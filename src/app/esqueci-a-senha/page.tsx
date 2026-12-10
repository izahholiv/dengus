import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/AuthForms";
import { AuthShell } from "@/components/auth/FormParts";

export const metadata: Metadata = {
  title: "Esqueci minha senha",
  robots: { index: false },
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell title="Esqueci minha senha" subtitle="Informe seu e-mail e enviaremos um link para criar uma nova senha.">
      <ForgotPasswordForm />
    </AuthShell>
  );
}
