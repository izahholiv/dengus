"use server";

import type { AuthError } from "@supabase/supabase-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type FormState = { error?: string; success?: string; email?: string } | undefined;

const MIN_PASSWORD = 8;

function text(formData: FormData, name: string) {
  return String(formData.get(name) ?? "").trim();
}

/** Endereço do site que fez o pedido (localhost no seu PC, onrender.com no ar). */
async function origin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? (host?.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/** Mensagens do Supabase em português. */
function translate(error: AuthError): string {
  switch (error.code) {
    case "invalid_credentials":
      return "E-mail ou senha incorretos.";
    case "email_not_confirmed":
      return "Confirme seu e-mail antes de entrar. Procure a mensagem da Dengus na sua caixa de entrada (e no spam).";
    case "user_already_exists":
    case "email_exists":
      return "Já existe uma conta com esse e-mail. Tente entrar ou recuperar a senha.";
    case "weak_password":
      return `Senha fraca. Use pelo menos ${MIN_PASSWORD} caracteres, misturando letras e números.`;
    case "same_password":
      return "A nova senha precisa ser diferente da atual.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Muitas tentativas em pouco tempo. Espere alguns minutos e tente de novo.";
    case "email_address_invalid":
      return "Esse e-mail não parece válido.";
    default:
      console.error("[auth]", error.code, error.message);
      return "Algo deu errado. Tente de novo em instantes.";
  }
}

export async function signUp(_: FormState, formData: FormData): Promise<FormState> {
  const name = text(formData, "name");
  const email = text(formData, "email").toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!name) return { error: "Informe seu nome.", email };
  if (!email) return { error: "Informe seu e-mail.", email };
  if (password.length < MIN_PASSWORD) return { error: `A senha precisa ter pelo menos ${MIN_PASSWORD} caracteres.`, email };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: name.slice(0, 120) },
      emailRedirectTo: `${await origin()}/auth/confirmar?next=/conta`,
    },
  });
  if (error) return { error: translate(error), email };

  // Com confirmação de e-mail desligada, a sessão já vem pronta.
  if (data.session) redirect("/conta");

  return {
    success: `Quase lá! Enviamos um link de confirmação para ${email}. Abra o e-mail e clique no link para ativar sua conta.`,
  };
}

export async function signIn(_: FormState, formData: FormData): Promise<FormState> {
  const email = text(formData, "email").toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Informe e-mail e senha.", email };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: translate(error), email };

  redirect("/conta");
}

export async function requestPasswordReset(_: FormState, formData: FormData): Promise<FormState> {
  const email = text(formData, "email").toLowerCase();
  if (!email) return { error: "Informe seu e-mail.", email };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await origin()}/auth/confirmar?next=/nova-senha`,
  });
  if (error && error.code !== "user_not_found") return { error: translate(error), email };

  // Mesma resposta exista ou não a conta, para não revelar quem é cliente.
  return {
    success: `Se houver uma conta com ${email}, você vai receber um link para criar uma nova senha.`,
  };
}

export async function updatePassword(_: FormState, formData: FormData): Promise<FormState> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (password.length < MIN_PASSWORD) return { error: `A senha precisa ter pelo menos ${MIN_PASSWORD} caracteres.` };
  if (password !== confirm) return { error: "As senhas não são iguais." };

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: "Seu link expirou. Peça um novo em \"Esqueci minha senha\"." };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: translate(error) };

  redirect("/conta?senha=alterada");
}

export async function updateProfile(_: FormState, formData: FormData): Promise<FormState> {
  const name = text(formData, "name").slice(0, 120);
  if (!name) return { error: "Informe seu nome." };

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/entrar");

  const { error } = await supabase.from("profiles").update({ full_name: name }).eq("id", data.user.id);
  if (error) {
    console.error("[perfil]", error.code, error.message);
    return { error: "Não foi possível salvar. Tente de novo." };
  }
  return { success: "Dados salvos." };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
