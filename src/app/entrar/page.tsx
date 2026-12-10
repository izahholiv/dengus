import type { Metadata } from "next";
import { Suspense } from "react";
import { SignInForm } from "@/components/auth/AuthForms";
import { AuthShell } from "@/components/auth/FormParts";

export const metadata: Metadata = {
  title: "Entrar",
  robots: { index: false },
};

async function SignInWithParams({ searchParams }: { searchParams: PageProps<"/entrar">["searchParams"] }) {
  const { erro } = await searchParams;
  return <SignInForm linkError={erro === "link"} />;
}

export default function SignInPage({ searchParams }: PageProps<"/entrar">) {
  return (
    <AuthShell title="Entrar" subtitle="Acompanhe seus pedidos e compre mais rápido.">
      <Suspense fallback={<SignInForm />}>
        <SignInWithParams searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}
