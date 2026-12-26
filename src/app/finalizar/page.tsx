import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { Container } from "@/components/ui/Container";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Finalizar compra",
  robots: { index: false },
};

/** Quem está logado já encontra nome e e-mail preenchidos. */
async function PrefilledForm() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return <CheckoutForm name="" email="" />;
  const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", data.user.id).maybeSingle();
  return <CheckoutForm name={profile?.full_name ?? ""} email={data.user.email ?? ""} />;
}

export default function CheckoutPage() {
  return (
    <Container className="py-10 md:py-16">
      <h1 className="heading mb-8 text-4xl md:text-6xl">Finalizar compra</h1>
      <Suspense fallback={<p className="py-10 text-muted">Carregando…</p>}>
        <PrefilledForm />
      </Suspense>
    </Container>
  );
}
