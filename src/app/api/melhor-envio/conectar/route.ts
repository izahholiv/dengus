import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { isAdmin } from "@/lib/admin";
import { authorizeUrl, CALLBACK_URL } from "@/lib/melhor-envio";

/** Começa a conexão da loja com o Melhor Envio. Só para a conta de ADMIN_EMAIL. */
export async function GET(request: NextRequest) {
  // O Melhor Envio sempre volta para o site publicado: a conexão precisa começar lá também.
  const callback = new URL(CALLBACK_URL);
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (host !== callback.host) {
    return NextResponse.redirect(new URL("/api/melhor-envio/conectar", callback.origin));
  }
  if (!(await isAdmin())) {
    return new Response("Entre em /entrar com a conta de administrador e abra este endereço de novo.", {
      status: 403,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const state = randomUUID();
  const response = NextResponse.redirect(authorizeUrl(state));
  response.cookies.set("me_state", state, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/api/melhor-envio",
    maxAge: 600,
  });
  return response;
}
