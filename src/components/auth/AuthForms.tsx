"use client";

import { useActionState } from "react";
import {
  requestPasswordReset,
  signIn,
  signUp,
  updatePassword,
  updateProfile,
  type FormState,
} from "@/lib/auth-actions";
import { Field, FormMessage, SubmitButton, TextLink } from "./FormParts";

export function SignInForm({ linkError }: { linkError?: boolean }) {
  const [state, action] = useActionState<FormState, FormData>(signIn, undefined);
  const error = state?.error ?? (linkError ? "Esse link expirou ou já foi usado. Entre com sua senha ou peça um novo link." : undefined);

  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <FormMessage error={error} />
      <Field label="E-mail" name="email" type="email" autoComplete="email" required defaultValue={state?.email} />
      <Field label="Senha" name="password" type="password" autoComplete="current-password" required />
      <div className="-mt-2 text-right text-sm">
        <TextLink href="/esqueci-a-senha">Esqueci minha senha</TextLink>
      </div>
      <SubmitButton pendingText="Entrando…">Entrar</SubmitButton>
      <p className="text-center text-[15px]">
        Ainda não tem conta? <TextLink href="/cadastro">Criar conta</TextLink>
      </p>
    </form>
  );
}

export function SignUpForm() {
  const [state, action] = useActionState<FormState, FormData>(signUp, undefined);

  if (state?.success) {
    return (
      <div className="flex flex-col gap-5">
        <FormMessage success={state.success} />
        <p className="text-[15px] text-muted">
          Não chegou? Confira a pasta de spam ou promoções. Já confirmou? <TextLink href="/entrar">Entrar</TextLink>
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <FormMessage error={state?.error} />
      <Field label="Nome" name="name" autoComplete="name" required maxLength={120} />
      <Field label="E-mail" name="email" type="email" autoComplete="email" required defaultValue={state?.email} />
      <Field
        label="Senha"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
        hint="Pelo menos 8 caracteres."
      />
      <p className="text-sm text-muted">
        Usamos seus dados conforme a nossa <TextLink href="/privacidade">Política de privacidade</TextLink>.
      </p>
      <SubmitButton pendingText="Criando conta…">Criar conta</SubmitButton>
      <p className="text-center text-[15px]">
        Já tem conta? <TextLink href="/entrar">Entrar</TextLink>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action] = useActionState<FormState, FormData>(requestPasswordReset, undefined);

  if (state?.success) return <FormMessage success={state.success} />;

  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <FormMessage error={state?.error} />
      <Field label="E-mail" name="email" type="email" autoComplete="email" required defaultValue={state?.email} />
      <SubmitButton pendingText="Enviando…">Enviar link</SubmitButton>
      <p className="text-center text-[15px]">
        Lembrou? <TextLink href="/entrar">Voltar para entrar</TextLink>
      </p>
    </form>
  );
}

export function NewPasswordForm() {
  const [state, action] = useActionState<FormState, FormData>(updatePassword, undefined);

  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <FormMessage error={state?.error} />
      <Field
        label="Nova senha"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
        hint="Pelo menos 8 caracteres."
      />
      <Field label="Repita a nova senha" name="confirm" type="password" autoComplete="new-password" required />
      <SubmitButton pendingText="Salvando…">Salvar nova senha</SubmitButton>
    </form>
  );
}

export function ProfileForm({ name }: { name: string }) {
  const [state, action] = useActionState<FormState, FormData>(updateProfile, undefined);

  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <FormMessage error={state?.error} success={state?.success} />
      <Field label="Nome" name="name" autoComplete="name" required maxLength={120} defaultValue={name} />
      <SubmitButton pendingText="Salvando…">Salvar</SubmitButton>
    </form>
  );
}
