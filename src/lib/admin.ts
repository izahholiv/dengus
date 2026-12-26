import "server-only";
import { createClient } from "@/lib/supabase/server";

/** true só para quem está logado com o e-mail (já confirmado) definido em ADMIN_EMAIL. */
export async function isAdmin(): Promise<boolean> {
  const admin = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!admin) return false;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return Boolean(data.user?.email_confirmed_at) && data.user?.email?.toLowerCase() === admin;
}
