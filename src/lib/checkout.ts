/** Regras do checkout usadas tanto na tela quanto no servidor. */

export const UFS = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA",
  "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
] as const;

export type CartItemInput = { slug: string; color: string; size: string; quantity: number };

export type CheckoutInput = {
  items: CartItemInput[];
  name: string;
  email: string;
  cpf: string;
  phone: string;
  cep: string;
  street: string;
  number: string;
  complement: string;
  district: string;
  city: string;
  state: string;
  shippingId: number;
  coupon: string;
  /** Total que o cliente viu na tela, em centavos. */
  expectedTotalCents: number;
  /** Pedido anterior deste navegador, ainda sem pagamento: é substituído pelo novo. */
  previousOrderId: string | null;
};

export type CheckoutResult = { error: string } | { orderId: string; paymentUrl: string | null };

/** Chave do localStorage com o último pedido criado neste navegador. */
export const LAST_ORDER_KEY = "dengus-pedido";

export const onlyDigits = (value: string) => value.replace(/\D/g, "");

/** Confere os dois dígitos verificadores do CPF. */
export function isCpf(value: string): boolean {
  const cpf = onlyDigits(value);
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
  const digit = (length: number) => {
    let sum = 0;
    for (let i = 0; i < length; i++) sum += Number(cpf[i]) * (length + 1 - i);
    return ((sum * 10) % 11) % 10;
  };
  return digit(9) === Number(cpf[9]) && digit(10) === Number(cpf[10]);
}

export const isUuid = (value: unknown): value is string =>
  typeof value === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);

export const discountCents = (subtotalCents: number, percent: number) => Math.round((subtotalCents * percent) / 100);
