import { LogOut, Package } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ProfileForm } from "@/components/auth/AuthForms";
import { AuthShell, FormMessage } from "@/components/auth/FormParts";
import { Button } from "@/components/ui/Button";
import { signOut } from "@/lib/auth-actions";
import { formatPrice } from "@/lib/format";
import { ORDER_STATUS } from "@/lib/order-status";
import type { OrderStatus } from "@/lib/orders";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Minha conta",
  robots: { index: false },
};

type OrderRow = { id: string; numero: number; status: OrderStatus; total_centavos: number; criado_em: string };

const formatDate = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });

async function Account({ searchParams }: { searchParams: PageProps<"/conta">["searchParams"] }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/entrar");

  const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", data.user.id).maybeSingle();
  const name = profile?.full_name || (data.user.user_metadata?.full_name as string | undefined) || "";
  const { senha } = await searchParams;

  // As regras do banco (RLS) já limitam aos pedidos desta pessoa.
  const { data: orders, error: ordersError } = await supabase
    .from("pedidos")
    .select("id, numero, status, total_centavos, criado_em")
    .order("criado_em", { ascending: false })
    .limit(50)
    .returns<OrderRow[]>();
  if (ordersError) console.error("[conta] pedidos:", ordersError.message);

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
        {ordersError ? (
          <p className="text-[15px] text-muted">Não conseguimos carregar seus pedidos agora.</p>
        ) : !orders?.length ? (
          <p className="flex items-center gap-2 text-[15px] text-muted">
            <Package size={18} aria-hidden="true" /> Seus pedidos vão aparecer aqui.
          </p>
        ) : (
          <ul>
            {orders.map((o) => (
              <li key={o.id} className="border-b border-line last:border-0">
                <Link href={`/pedido/${o.id}`} className="flex items-baseline justify-between gap-4 py-4 hover:text-brand">
                  <span>
                    <strong>Pedido nº {o.numero}</strong>
                    <span className="block text-sm text-muted">
                      {formatDate(o.criado_em)} · {ORDER_STATUS[o.status].label}
                    </span>
                  </span>
                  <span>{formatPrice(o.total_centavos)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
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
