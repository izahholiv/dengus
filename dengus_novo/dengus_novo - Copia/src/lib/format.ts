const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

/** Formata centavos como "R$ 129,00". */
export function formatPrice(cents: number): string {
  // Intl usa espaço não separável entre "R$" e o valor; normaliza para espaço comum.
  return brl.format(cents / 100).replace(/\u00a0/g, " ");
}
