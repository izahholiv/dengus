-- =============================================================
-- 0003 — Integrações: guarda o acesso do site ao Melhor Envio
-- Cole tudo no Supabase: SQL Editor → New query → Run.
-- Pode rodar de novo sem problema (não apaga dados).
--
-- Contém chaves de acesso: só o servidor do site lê esta tabela.
-- Visitantes e clientes logados não têm permissão nenhuma nela.
-- =============================================================

create table if not exists public.integracoes (
  nome            text primary key,
  access_token    text not null,
  refresh_token   text not null,
  expira_em       timestamptz not null,
  atualizado_em   timestamptz not null default now()
);
comment on table public.integracoes is 'Acessos a serviços externos (Melhor Envio). Preenchida pelo site: não edite nem compartilhe.';

alter table public.integracoes enable row level security;

revoke all on public.integracoes from anon, authenticated;
grant select, insert, update, delete on public.integracoes to service_role;
