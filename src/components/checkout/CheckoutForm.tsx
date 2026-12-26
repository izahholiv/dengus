"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Field, FormMessage } from "@/components/auth/FormParts";
import { Button } from "@/components/ui/Button";
import { selectSubtotal, useCart, useMounted } from "@/lib/cart-store";
import { discountCents, isCpf, LAST_ORDER_KEY, onlyDigits, UFS } from "@/lib/checkout";
import { formatPrice } from "@/lib/format";
import type { ShippingOption } from "@/lib/melhor-envio";
import { checkCoupon, createOrder } from "@/lib/order-actions";
import { site } from "@/lib/site";

const maskCep = (v: string) => onlyDigits(v).slice(0, 8).replace(/^(\d{5})(\d)/, "$1-$2");
const maskCpf = (v: string) =>
  onlyDigits(v).slice(0, 11).replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2");
const maskPhone = (v: string) => {
  const d = onlyDigits(v).slice(0, 11);
  if (d.length < 3) return d;
  const split = d.length > 10 ? 7 : 6;
  return `(${d.slice(0, 2)}) ${d.slice(2, split)}${d.length > split ? `-${d.slice(split)}` : ""}`;
};

const legend = "heading mb-5 text-xl";

const ADDRESS_FIELDS = ["street", "district", "city", "state"] as const;
type Address = Record<(typeof ADDRESS_FIELDS)[number], string>;

/** Endereço do CEP pelo ViaCEP (serviço público). null se não achar: a pessoa digita à mão. */
async function findAddress(cep: string): Promise<Address | null> {
  try {
    const res = await fetch(`https://viacep.com.br/ws/${onlyDigits(cep)}/json/`, { signal: AbortSignal.timeout(6_000) });
    const data = (await res.json()) as { erro?: unknown; logradouro?: string; bairro?: string; localidade?: string; uf?: string };
    if (!res.ok || data.erro) return null;
    return { street: data.logradouro ?? "", district: data.bairro ?? "", city: data.localidade ?? "", state: data.uf ?? "" };
  } catch {
    return null;
  }
}

type Quote = { options: ShippingOption[]; subtotalCents: number };

export function CheckoutForm({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const mounted = useMounted();
  const lines = useCart((s) => s.lines);
  const cartSubtotal = useCart(selectSubtotal);

  const [cpf, setCpf] = useState("");
  const [phone, setPhone] = useState("");
  const [cep, setCep] = useState("");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoting, setQuoting] = useState(false);
  const [quoteError, setQuoteError] = useState("");
  const [shippingId, setShippingId] = useState<number | null>(null);
  const [couponCode, setCouponCode] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; percent: number } | null>(null);
  const [couponError, setCouponError] = useState("");
  const [checkingCoupon, setCheckingCoupon] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const lastQuote = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);
  const lastAddress = useRef<Address | null>(null);

  // Voltar do Mercado Pago pelo navegador traz a página como estava: libera o botão de novo.
  useEffect(() => {
    const onShow = (event: PageTransitionEvent) => {
      if (event.persisted) setSending(false);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  if (!mounted) return <p className="py-10 text-muted">Carregando…</p>;
  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-start gap-6 py-10">
        <p className="text-lg">Sua sacola está vazia.</p>
        <Button href="/loja">Ver o Drop 1</Button>
      </div>
    );
  }

  const items = lines.map((l) => ({ slug: l.slug, color: l.color, size: l.size, quantity: l.quantity }));
  // Depois da cotação, valem os preços do servidor.
  const subtotal = quote?.subtotalCents ?? cartSubtotal;
  const discount = coupon ? discountCents(subtotal, coupon.percent) : 0;
  const shipping = quote?.options.find((o) => o.id === shippingId) ?? null;
  const total = subtotal - discount + (shipping?.priceCents ?? 0);

  async function fillAddress(value: string) {
    if (onlyDigits(value).length !== 8) return;
    const address = (await findAddress(value)) ?? { street: "", district: "", city: "", state: "" };
    const form = formRef.current;
    // Ignora a resposta se o CEP mudou enquanto ela não chegava.
    if (!form || new FormData(form).get("cep") !== value) return;
    for (const name of ADDRESS_FIELDS) {
      const field = form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement;
      // CEP não encontrado, ou único da cidade (sem rua): apaga só o que nós preenchemos, nunca o que a pessoa digitou.
      if (address[name] || field.value === lastAddress.current?.[name]) field.value = address[name];
    }
    lastAddress.current = address;
  }

  async function loadQuote(value: string) {
    const request = ++lastQuote.current;
    setQuote(null);
    setShippingId(null);
    setQuoteError("");
    if (onlyDigits(value).length !== 8) {
      setQuoting(false);
      return;
    }
    setQuoting(true);
    try {
      const res = await fetch("/api/frete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cep: value, items }),
      });
      const data = (await res.json()) as Partial<Quote> & { error?: string };
      if (request !== lastQuote.current) return;
      if (!data.options || data.subtotalCents === undefined) setQuoteError(data.error ?? "Não conseguimos calcular o frete.");
      else if (data.options.length === 0) setQuoteError("Nenhuma entrega disponível para este CEP. Confira os números.");
      else {
        setQuote({ options: data.options, subtotalCents: data.subtotalCents });
        setShippingId(data.options[0].id);
      }
    } catch {
      if (request === lastQuote.current) setQuoteError("Não conseguimos calcular o frete agora. Tente de novo em instantes.");
    } finally {
      if (request === lastQuote.current) setQuoting(false);
    }
  }

  async function applyCoupon() {
    setCouponError("");
    setCheckingCoupon(true);
    try {
      const result = await checkCoupon(couponCode);
      if ("error" in result) setCouponError(result.error);
      else setCoupon(result);
    } catch {
      setCouponError("Não conseguimos conferir o cupom agora.");
    } finally {
      setCheckingCoupon(false);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = new FormData(event.currentTarget);
    const text = (field: string) => String(form.get(field) ?? "").trim();
    setError("");
    if (!isCpf(cpf)) return setError("Confira o CPF: ele não parece válido.");
    if (!shipping) return setError("Informe o CEP e escolha uma opção de entrega.");

    setSending(true);
    try {
      const result = await createOrder({
        items,
        name: text("name"),
        email: text("email"),
        cpf,
        phone,
        cep,
        street: text("street"),
        number: text("number"),
        complement: text("complement"),
        district: text("district"),
        city: text("city"),
        state: text("state"),
        shippingId: shipping.id,
        coupon: coupon?.code ?? "",
        expectedTotalCents: total,
        previousOrderId: localStorage.getItem(LAST_ORDER_KEY),
      });
      if ("error" in result) {
        setError(result.error);
        setSending(false);
        return;
      }
      localStorage.setItem(LAST_ORDER_KEY, result.orderId);
      // Continua "enviando" até a página trocar, para não criar dois pedidos.
      if (result.paymentUrl) window.location.assign(result.paymentUrl);
      else {
        router.push(`/pedido/${result.orderId}`);
        setSending(false);
      }
    } catch {
      setError("Não conseguimos abrir o pagamento agora. Tente de novo em instantes.");
      setSending(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_380px] lg:gap-16">
      <div className="flex flex-col gap-10">
        <fieldset>
          <legend className={legend}>Seus dados</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Nome completo" name="name" autoComplete="name" defaultValue={name} required maxLength={120} className="sm:col-span-2" />
            <Field label="E-mail" name="email" type="email" autoComplete="email" defaultValue={email} required maxLength={160} className="sm:col-span-2" />
            <Field label="CPF" name="cpf" inputMode="numeric" value={cpf} onChange={(e) => setCpf(maskCpf(e.target.value))} required placeholder="000.000.000-00" />
            <Field label="Telefone" name="phone" type="tel" autoComplete="tel-national" value={phone} onChange={(e) => setPhone(maskPhone(e.target.value))} required placeholder="(11) 90000-0000" />
          </div>
        </fieldset>

        <fieldset>
          <legend className={legend}>Entrega</legend>
          <div className="grid gap-5 sm:grid-cols-6">
            <Field
              label="CEP"
              name="cep"
              inputMode="numeric"
              autoComplete="postal-code"
              value={cep}
              onChange={(e) => {
                const next = maskCep(e.target.value);
                if (next === cep) return;
                setCep(next);
                void loadQuote(next);
                void fillAddress(next);
              }}
              required
              placeholder="00000-000"
              className="sm:col-span-2"
            />
            <Field label="Rua" name="street" autoComplete="address-line1" required maxLength={160} className="sm:col-span-4" />
            <Field label="Número" name="number" required maxLength={20} className="sm:col-span-2" />
            <Field label="Complemento (opcional)" name="complement" autoComplete="address-line2" maxLength={100} className="sm:col-span-4" />
            <Field label="Bairro" name="district" autoComplete="address-level3" required maxLength={100} className="sm:col-span-2" />
            <Field label="Cidade" name="city" autoComplete="address-level2" required maxLength={100} className="sm:col-span-2" />
            <div className="flex flex-col gap-2 sm:col-span-2">
              <label htmlFor="campo-state" className="text-sm font-bold tracking-wide uppercase">
                Estado
              </label>
              <select id="campo-state" name="state" autoComplete="address-level1" required defaultValue="" className="h-12 w-full border border-black bg-white px-4 text-base">
                <option value="" disabled>
                  Escolha
                </option>
                {UFS.map((uf) => (
                  <option key={uf}>{uf}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-6" aria-live="polite">
            {!quoting && !quote && !quoteError && <p className="text-sm text-muted">Digite o CEP para ver as opções de entrega.</p>}
            {quoting && <p className="text-sm text-muted">Calculando o frete…</p>}
            {quoteError && <FormMessage error={quoteError} />}
            {quote && (
              <div role="radiogroup" aria-label="Opções de entrega" className="flex flex-col gap-2">
                {quote.options.map((o) => (
                  <label key={o.id} className="flex cursor-pointer items-center gap-3 border border-line p-4 has-checked:border-black">
                    <input
                      type="radio"
                      name="shipping"
                      checked={o.id === shippingId}
                      onChange={() => setShippingId(o.id)}
                      className="h-4 w-4 accent-brand"
                    />
                    <span className="flex-1 text-[15px]">
                      {[o.company, o.name].filter(Boolean).join(" ")}
                      <span className="block text-xs text-muted">
                        até {o.days} {o.days === 1 ? "dia útil" : "dias úteis"} após a postagem
                      </span>
                    </span>
                    <strong>{o.priceCents === 0 ? "Grátis" : formatPrice(o.priceCents)}</strong>
                  </label>
                ))}
              </div>
            )}
          </div>
        </fieldset>
      </div>

      <aside aria-label="Resumo do pedido" className="self-start lg:sticky lg:top-[100px]">
        <div className="flex flex-col gap-5 bg-photo p-6">
          <h2 className="heading text-xl">Resumo</h2>
          <ul className="flex flex-col gap-3 text-sm">
            {lines.map((l) => (
              <li key={l.id} className="flex justify-between gap-4">
                <span>
                  {l.quantity}x {l.name}
                  <span className="block text-xs text-muted">
                    {l.colorLabel} / {l.size}
                  </span>
                </span>
                <span>{formatPrice(l.priceCents * l.quantity)}</span>
              </li>
            ))}
          </ul>

          <div className="border-t border-line pt-5">
            {coupon ? (
              <p className="flex items-center justify-between text-sm">
                <span>
                  Cupom <strong>{coupon.code}</strong>
                  <span className="block text-xs text-muted">Válido na primeira compra de cada CPF.</span>
                </span>
                <button type="button" onClick={() => setCoupon(null)} className="cursor-pointer underline underline-offset-4 hover:text-brand">
                  Remover
                </button>
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                <label htmlFor="cupom" className="text-sm font-bold">
                  Cupom
                </label>
                <div className="flex gap-2">
                  <input
                    id="cupom"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    onKeyDown={(e) => {
                      if (e.key !== "Enter") return;
                      e.preventDefault();
                      void applyCoupon();
                    }}
                    maxLength={20}
                    autoComplete="off"
                    className="h-12 w-full min-w-0 border border-black bg-white px-3 text-base"
                  />
                  <Button variant="secondary" onClick={applyCoupon} disabled={checkingCoupon}>
                    Aplicar
                  </Button>
                </div>
                {couponError && (
                  <p role="alert" className="text-sm text-brand">
                    {couponError}
                  </p>
                )}
              </div>
            )}
          </div>

          <dl className="flex flex-col gap-2 border-t border-line pt-5 text-sm" aria-live="polite">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>{formatPrice(subtotal)}</dd>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-800">
                <dt>Desconto</dt>
                <dd>- {formatPrice(discount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt>Frete</dt>
              <dd>{!shipping ? "Informe o CEP" : shipping.priceCents === 0 ? "Grátis" : formatPrice(shipping.priceCents)}</dd>
            </div>
            <div className="flex items-baseline justify-between pt-2 text-xl font-bold">
              <dt>Total</dt>
              <dd>{formatPrice(total)}</dd>
            </div>
          </dl>

          <FormMessage error={error} />
          <Button type="submit" size="lg" fullWidth disabled={sending}>
            {sending ? "Abrindo pagamento…" : "Pagar"}
          </Button>
          <p className="text-xs text-muted">
            Pix ou cartão em até {site.promo.installments}x, no ambiente seguro do Mercado Pago. Suas peças ficam reservadas por 30 minutos.
            Veja como cuidamos dos seus dados na{" "}
            <Link href="/privacidade" target="_blank" className="underline underline-offset-2 hover:text-brand">
              Política de privacidade
            </Link>
            .
          </p>
        </div>
      </aside>
    </form>
  );
}
