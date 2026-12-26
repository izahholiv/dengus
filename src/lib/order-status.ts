import type { OrderStatus } from "@/lib/orders";

/** Textos de cada situação do pedido para o cliente. */
export const ORDER_STATUS: Record<OrderStatus, { label: string; text: string }> = {
  aguardando: { label: "Aguardando pagamento", text: "Assim que o pagamento for confirmado, esta página atualiza sozinha." },
  pago: { label: "Pagamento confirmado", text: "Recebemos seu pagamento! Postamos em até 2 dias úteis." },
  enviado: { label: "Enviado", text: "Seu pedido está a caminho." },
  entregue: { label: "Entregue", text: "Seu pedido foi entregue. Aproveite!" },
  expirado: { label: "Reserva vencida", text: "O pagamento não foi concluído a tempo e as peças voltaram para a loja." },
  cancelado: { label: "Cancelado", text: "Este pedido foi cancelado e não será cobrado." },
  estornar: { label: "Devolução em andamento", text: "O pagamento chegou depois do prazo e a peça esgotou. Vamos devolver todo o valor." },
  estornado: { label: "Valor devolvido", text: "O valor deste pedido foi devolvido pelo Mercado Pago." },
};
