import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Só deixa voltar para páginas do próprio site. */
function safeNext(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/conta";
}

/**
 * Destino dos links enviados por e-mail (confirmar cadastro, recuperar senha).
 * Troca o código do link por uma sessão e leva a pessoa para a página certa.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  // Atrás do proxy do Render, o endereço público vem nesses cabeçalhos.
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? request.nextUrl.host;
  const proto = request.headers.get("x-forwarded-proto") ?? request.nextUrl.protocol.replace(":", "");
  const origin = `${proto}://${host}`;
  const next = safeNext(searchParams.get("next"));
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  const supabase = await createClient();
  let ok = false;

  if (code) {
    ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  } else if (tokenHash && type) {
    ok = !(await supabase.auth.verifyOtp({ token_hash: tokenHash, type })).error;
  }

  if (ok) {
    const destination = type === "recovery" ? "/nova-senha" : next;
    return NextResponse.redirect(new URL(destination, origin));
  }
  return NextResponse.redirect(new URL("/entrar?erro=link", origin));
}
