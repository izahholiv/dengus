import { LogOut, Package } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ProfileForm } from "@/components/auth/AuthForms";
import { AuthShell, FormMessage } from "@/components/auth/FormParts";
import { Button } from "@/components/ui/Button";
import { signOut } from "@/lib/auth-actions";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Minha conta",
  robots: { index: false },
};

async function Account({ searchParams }: { searchParams: PageProps<"/conta">["searchParams"] }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/entrar");

  const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", data.user.id).maybeSingle();
  const name = profile?.full_name || (data.user.user_metadata?.full_name as string | undefined) || "";
  const { senha } = await searchParams;

  return (
    <div className="flex flex-col gap-10">
      {senha === "alterada" && <FormMessage success="Senha alterada com sucesso." />}

      <section aria-labelledby="dados-title" className="flex flex-col gap-5">
        <h2 id="dados-title" className="text-sm font-bold tracking-[0.2em] uppercase">
          Seus dados
        </h2>
        <p className="text-[15px]">
          <span className="text-muted">E-mail:</span> {data.user.email}
        </p>
        <ProfileForm name={name} />
      </section>

      <section aria-labelledby="pedidos-title" className="flex flex-col gap-3 border-t border-line pt-8">
        <h2 id="pedidos-title" className="text-sm font-bold tracking-[0.2em] uppercase">
          Pedidos
        </h2>
        <p className="flex items-center gap-2 text-[15px] text-muted">
          <Package size={18} aria-hidden="true" /> Seus pedidos vão aparecer aqui.
        </p>
      </section>

      <form action={signOut} className="border-t border-line pt-8">
        <Button type="submit" variant="secondary" fullWidth>
          <LogOut size={18} aria-hidden="true" /> Sair da conta
        </Button>
      </form>
    </div>
  );
}

export default function AccountPage({ searchParams }: PageProps<"/conta">) {
  return (
    <AuthShell title="Minha conta">
      <Suspense fallback={<p className="text-muted">Carregando…</p>}>
        <Account searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}
