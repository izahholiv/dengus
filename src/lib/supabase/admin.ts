import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseEnv } from "@/lib/supabase/server";

/**
 * Cliente com a chave secreta: ignora as regras de acesso do banco (RLS).
 * Use só no servidor e nunca devolva o resultado bruto para o navegador.
 */
export function createAdminClient() {
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!secret) throw new Error("Falta SUPABASE_SECRET_KEY nas variáveis de ambiente");
  return createClient(supabaseEnv().url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
}
