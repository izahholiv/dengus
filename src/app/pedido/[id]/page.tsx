import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OrderWatcher } from "@/components/checkout/OrderWatcher";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { formatPrice } from "@/lib/format";
import { ORDER_STATUS } from "@/lib/order-status";
import { getOrder, syncOrder } from "@/lib/orders";

export const metadata: Metadata = {
  title: "Seu pedido",
  robots: { index: false },
  referrer: "no-referrer",
};

const UNPAID = ["aguardando", "expirado", "cancelado", "estornar"];

async function OrderDetails({ params }: { params: PageProps<"/pedido/[id]">["params"] }) {
  const { id } = await params;
  let order = await getOrder(id);
  if (!order) notFound();

  if (UNPAID.includes(order.status)) {
    try {
      await syncOrder(id);
      order = (await getOrder(id)) ?? order;
    } catch (error) {
      console.error("[pedido] conferência:", error instanceof Error ? error.message : error);
    }
  }

  const status = ORDER_STATUS[order.status];
  const waiting = order.status === "aguardando";
  return (
    <div className="flex flex-col gap-8">
      <OrderWatcher orderId={order.id} waiting={waiting} paid={["pago", "enviado", "entregue"].includes(order.status)} />
      <div aria-live="polite">
        <p className="text-sm text-muted">Pedido nº {order.numero}</p>
        <h1 className="heading mt-2 text-4xl md:text-5xl">{status.label}</h1>
        <p className="mt-3 text-[15px]">{status.text}</p>
        {order.codigo_rastreio && (
          <p className="mt-3 text-[15px]">
            Código de rastreio: <strong>{order.codigo_rastreio}</strong>
          </p>
        )}
      </div>

      {waiting && order.mp_link && (
        <div className="flex flex-col gap-2">
          <Button href={order.mp_link} size="lg">
            Ir para o pagamento
          </Button>
          <p className="text-xs text-muted">O link vale por 30 minutos depois do pedido. Se você já gerou o Pix, é só pagar no app do seu banco.</p>
        </div>
      )}

      <section aria-label="Itens" className="bg-photo p-6">
        <ul className="flex flex-col gap-3 text-sm">
          {order.pedido_itens.map((i) => (
            <li key={`${i.nome}${i.cor_nome}${i.tamanho}`} className="flex justify-between gap-4">
              <span>
                {i.quantidade}x {i.nome}
                <span className="block text-xs text-muted">
                  {i.cor_nome} / {i.tamanho}
                </span>
              </span>
              <span>{formatPrice(i.preco_centavos * i.quantidade)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-5 flex flex-col gap-2 border-t border-line pt-5 text-sm">
          {order.desconto_centavos > 0 && (
            <div className="flex justify-between">
              <dt>Cupom {order.cupom}</dt>
              <dd>- {formatPrice(order.desconto_centavos)}</dd>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <dt>
              {order.frete_nome} (até {order.frete_prazo_dias} {order.frete_prazo_dias === 1 ? "dia útil" : "dias úteis"} após a postagem)
            </dt>
            <dd>{order.frete_centavos === 0 ? "Grátis" : formatPrice(order.frete_centavos)}</dd>
          </div>
          <div className="flex justify-between pt-2 text-xl font-bold">
            <dt>Total</dt>
            <dd>{formatPrice(order.total_centavos)}</dd>
          </div>
        </dl>
      </section>

      <Button href="/loja" variant="secondary">
        Voltar para a loja
      </Button>
    </div>
  );
}

export default function OrderPage({ params }: PageProps<"/pedido/[id]">) {
  return (
    <Container className="py-10 md:py-16">
      <div className="mx-auto w-full max-w-xl">
        <Suspense fallback={<p className="text-muted">Carregando seu pedido…</p>}>
          <OrderDetails params={params} />
        </Suspense>
      </div>
    </Container>
  );
}
