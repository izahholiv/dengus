import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

const DAY_MS = 24 * 60 * 60 * 1000;
/** O acesso dura 30 dias; renovamos quando faltam menos de 7. */
const REFRESH_BEFORE_MS = 7 * DAY_MS;

/** Pacote de 1 camiseta. Peso em kg e medidas em cm, como o Melhor Envio pede. */
const PACKAGE = { weight: 0.2, width: 25, height: 4, length: 30 };
const ORIGIN_CEP = "09181610";

type TokenRow = { access_token: string; refresh_token: string; expira_em: string };

function config() {
  const clientId = process.env.MELHOR_ENVIO_CLIENT_ID?.trim();
  const clientSecret = process.env.MELHOR_ENVIO_CLIENT_SECRET?.trim();
  const contact = process.env.MELHOR_ENVIO_CONTATO?.trim();
  if (!clientId || !clientSecret || !contact) {
    throw new Error("Faltam MELHOR_ENVIO_CLIENT_ID, MELHOR_ENVIO_CLIENT_SECRET ou MELHOR_ENVIO_CONTATO");
  }
  const production = process.env.MELHOR_ENVIO_AMBIENTE?.trim() === "producao";
  return {
    clientId,
    clientSecret,
    // Obrigatório em toda chamada: nome do aplicativo e e-mail de contato.
    userAgent: `Dengus Site (${contact})`,
    baseUrl: production ? "https://melhorenvio.com.br" : "https://sandbox.melhorenvio.com.br",
    // Teste e produção têm acessos separados.
    rowName: production ? "melhor-envio-producao" : "melhor-envio-teste",
  };
}

/** Precisa ser idêntica à cadastrada no aplicativo do Melhor Envio. */
export const CALLBACK_URL =
  process.env.MELHOR_ENVIO_CALLBACK?.trim() || "https://dengus.onrender.com/api/melhor-envio/callback";

export function authorizeUrl(state: string): string {
  const { baseUrl, clientId } = config();
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: CALLBACK_URL,
    response_type: "code",
    state,
    scope: "shipping-calculate",
  });
  return `${baseUrl}/oauth/authorize?${params}`;
}

async function requestToken(grant: Record<string, string>): Promise<string> {
  const { baseUrl, clientId, clientSecret, userAgent, rowName } = config();
  const res = await fetch(`${baseUrl}/oauth/token`, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json", "User-Agent": userAgent },
    body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, ...grant }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  // Nunca registrar o corpo da resposta de sucesso: ele contém o acesso.
  if (!res.ok) throw new Error(`Melhor Envio recusou o acesso (HTTP ${res.status})`);
  const data = (await res.json()) as { access_token?: string; refresh_token?: string; expires_in?: number };
  if (!data.access_token || !data.refresh_token) throw new Error("Resposta de acesso do Melhor Envio incompleta");

  const { error } = await createAdminClient()
    .from("integracoes")
    .upsert({
      nome: rowName,
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expira_em: new Date(Date.now() + (data.expires_in ? data.expires_in * 1000 : 30 * DAY_MS)).toISOString(),
      atualizado_em: new Date().toISOString(),
    });
  if (error) throw new Error(`Erro ao guardar o acesso do Melhor Envio: ${error.message}`);
  return data.access_token;
}

export async function connect(code: string): Promise<void> {
  await requestToken({ grant_type: "authorization_code", redirect_uri: CALLBACK_URL, code });
}

async function readToken(): Promise<TokenRow> {
  const { data, error } = await createAdminClient()
    .from("integracoes")
    .select("access_token, refresh_token, expira_em")
    .eq("nome", config().rowName)
    .maybeSingle<TokenRow>();
  if (error) throw new Error(`Erro ao ler o acesso do Melhor Envio: ${error.message}`);
  if (!data) throw new Error("Melhor Envio ainda não conectado: abra /api/melhor-envio/conectar");
  return data;
}

async function accessToken(): Promise<string> {
  const row = await readToken();
  const remaining = new Date(row.expira_em).getTime() - Date.now();
  if (remaining > REFRESH_BEFORE_MS) return row.access_token;
  try {
    return await requestToken({ grant_type: "refresh_token", refresh_token: row.refresh_token });
  } catch (error) {
    // Outra visita pode ter renovado ao mesmo tempo; senão, o acesso atual ainda serve até vencer.
    const latest = await readToken();
    if (new Date(latest.expira_em).getTime() > Date.now()) return latest.access_token;
    throw error;
  }
}

export type ShippingOption = {
  id: number;
  name: string;
  company: string;
  priceCents: number;
  /** Prazo da transportadora, em dias úteis, contado após a postagem. */
  days: number;
};

type QuoteItem = { id: string; priceCents: number; quantity: number };
type ServiceRow = {
  id: number;
  name: string;
  custom_price?: string;
  custom_delivery_time?: number;
  company?: { name?: string };
  error?: string;
};

/** Com um serviço só, o Melhor Envio devolve o objeto direto, em vez de uma lista. */
function toServices(data: unknown): ServiceRow[] {
  if (Array.isArray(data)) return data as ServiceRow[];
  if (data && typeof data === "object") {
    const rows = "id" in data ? [data] : Object.values(data).filter((v) => v && typeof v === "object" && "id" in v);
    if (rows.length > 0) return rows as ServiceRow[];
  }
  throw new Error("Resposta inesperada na cotação do Melhor Envio");
}

/** Cota o frete para um CEP (8 dígitos). Retorna da opção mais barata para a mais cara. */
export async function quoteShipping(cep: string, items: QuoteItem[]): Promise<ShippingOption[]> {
  const { baseUrl, userAgent } = config();
  const res = await fetch(`${baseUrl}/api/v2/me/shipment/calculate`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${await accessToken()}`,
      "User-Agent": userAgent,
    },
    body: JSON.stringify({
      from: { postal_code: ORIGIN_CEP },
      to: { postal_code: cep },
      products: items.map((i) => ({
        id: i.id,
        ...PACKAGE,
        insurance_value: i.priceCents / 100,
        quantity: i.quantity,
      })),
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (res.status === 422) {
    const { errors } = (await res.json().catch(() => ({}))) as { errors?: Record<string, unknown> };
    // CEP que não existe: sem opções, e a tela pede para conferir os números.
    if (errors?.postal_code) return [];
  }
  if (!res.ok) throw new Error(`Erro na cotação do Melhor Envio (HTTP ${res.status})`);

  return toServices(await res.json())
    .filter((s) => !s.error && Number(s.custom_price) > 0 && Number.isFinite(Number(s.custom_delivery_time)))
    .map((s) => ({
      id: s.id,
      name: s.name,
      company: s.company?.name ?? "",
      priceCents: Math.round(Number(s.custom_price) * 100),
      days: Number(s.custom_delivery_time),
    }))
    .sort((a, b) => a.priceCents - b.priceCents);
}
