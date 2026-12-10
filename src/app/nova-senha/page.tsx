import type { Metadata } from "next";
import { NewPasswordForm } from "@/components/auth/AuthForms";
import { AuthShell } from "@/components/auth/FormParts";

export const metadata: Metadata = {
  title: "Nova senha",
  robots: { index: false },
};

export default function NewPasswordPage() {
  return (
    <AuthShell title="Nova senha" subtitle="Escolha uma nova senha para sua conta.">
      <NewPasswordForm />
    </AuthShell>
  );
}
