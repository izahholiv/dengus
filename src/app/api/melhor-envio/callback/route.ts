import type { NextRequest } from "next/server";
import { isAdmin } from "@/lib/admin";
import { connect } from "@/lib/melhor-envio";

function text(message: string, status = 200) {
  return new Response(message, {
    status,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Set-Cookie": "me_state=; Path=/api/melhor-envio; Max-Age=0; HttpOnly; Secure; SameSite=Lax",
    },
  });
}

/** Volta do Melhor Envio: troca o código recebido pelo acesso e guarda no banco. */
export async function GET(request: NextRequest) {
  if (!(await isAdmin())) return text("Acesso restrito à conta de administrador.", 403);

  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const expected = request.cookies.get("me_state")?.value;
  if (!code || !state || !expected || state !== expected) {
    return text("Conexão não concluída. Abra /api/melhor-envio/conectar e tente de novo.", 400);
  }

  try {
    await connect(code);
  } catch (error) {
    console.error("[melhor-envio] conexão:", error instanceof Error ? error.message : error);
    return text("O Melhor Envio não confirmou a conexão. Confira as chaves e tente de novo.", 502);
  }
  return text("Pronto! Melhor Envio conectado. Pode fechar esta aba.");
}
