-- =============================================================
-- 0002 — Catálogo: produtos, cores, tamanhos, estoque e fotos
-- Cole tudo no Supabase: SQL Editor → New query → Run.
-- Pode rodar de novo sem problema (não apaga nem duplica dados).
--
-- Como as tabelas se ligam (pelo "slug", o nome curto do produto na URL):
--   produtos          → um por produto  (ex.: camiseta-oversized-001)
--   produto_cores     → cores de cada produto, com as fotos
--   produto_tamanhos  → tamanhos de cada produto, com as medidas
--   estoque           → quantidade por produto + cor + tamanho
-- =============================================================

-- ---------- Tabelas ----------

create table if not exists public.produtos (
  slug            text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  nome            text not null,
  preco           numeric(10, 2) not null check (preco > 0),
  selo            text not null default '',
  descricao       text not null default '',
  detalhes        text[] not null default '{}',
  ativo           boolean not null default true,
  ordem           integer not null default 0,
  criado_em       timestamptz not null default now(),
  atualizado_em   timestamptz not null default now()
);
comment on table  public.produtos is 'Produtos da loja. Desmarque "ativo" para tirar um produto do site sem apagar.';
comment on column public.produtos.slug is 'Nome curto na URL: só letras minúsculas, números e hífen. Ex.: camiseta-oversized-003';
comment on column public.produtos.preco is 'Preço em reais. Ex.: 129.00';
comment on column public.produtos.selo is 'Etiqueta vermelha sobre a foto. Ex.: 100% ALGODÃO';
comment on column public.produtos.detalhes is 'Lista de itens da aba Detalhes.';
comment on column public.produtos.ordem is 'Ordem na loja: menor aparece primeiro.';

create table if not exists public.produto_cores (
  produto         text not null references public.produtos (slug) on update cascade on delete cascade,
  cor             text not null check (cor ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  nome            text not null,
  cor_hex         text not null check (cor_hex ~ '^#[0-9A-Fa-f]{6}$'),
  foto_frente     text not null,
  foto_costas     text,
  ordem           integer not null default 0,
  primary key (produto, cor)
);
comment on table  public.produto_cores is 'Cores de cada produto, com as fotos.';
comment on column public.produto_cores.cor is 'Nome curto da cor: minúsculas, sem acento. Ex.: preta';
comment on column public.produto_cores.nome is 'Nome que aparece no site. Ex.: Preta';
comment on column public.produto_cores.cor_hex is 'Cor da bolinha. Ex.: #000000';
comment on column public.produto_cores.foto_frente is 'Link da foto (Storage → produtos → Get URL) ou caminho /images/...';
comment on column public.produto_cores.foto_costas is 'Opcional. Link da foto das costas.';

create table if not exists public.produto_tamanhos (
  produto         text not null references public.produtos (slug) on update cascade on delete cascade,
  tamanho         text not null check (char_length(tamanho) between 1 and 5),
  largura_cm      numeric(5, 1),
  comprimento_cm  numeric(5, 1),
  ordem           integer not null default 0,
  primary key (produto, tamanho)
);
comment on table  public.produto_tamanhos is 'Tamanhos de cada produto e as medidas da tabela. "ordem" define a sequência (P=1, M=2, G=3...).';

create table if not exists public.estoque (
  produto         text not null,
  cor             text not null,
  tamanho         text not null,
  quantidade      integer not null default 0 check (quantidade >= 0),
  atualizado_em   timestamptz not null default now(),
  primary key (produto, cor, tamanho),
  foreign key (produto, cor) references public.produto_cores (produto, cor) on update cascade on delete cascade,
  foreign key (produto, tamanho) references public.produto_tamanhos (produto, tamanho) on update cascade on delete cascade
);
comment on table public.estoque is 'Quantidade disponível por produto, cor e tamanho. Zero = esgotado.';

-- ---------- atualizado_em automático ----------

drop trigger if exists produtos_set_updated_at on public.produtos;
drop trigger if exists estoque_set_updated_at on public.estoque;

create or replace function public.set_atualizado_em()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.atualizado_em = now();
  return new;
end;
$$;

create trigger produtos_set_updated_at before update on public.produtos
  for each row execute function public.set_atualizado_em();
create trigger estoque_set_updated_at before update on public.estoque
  for each row execute function public.set_atualizado_em();

-- ---------- Segurança ----------
-- O site só LÊ o catálogo. Alterações são feitas por você no painel
-- (que usa um acesso de administrador) ou pelo servidor do site.

alter table public.produtos         enable row level security;
alter table public.produto_cores    enable row level security;
alter table public.produto_tamanhos enable row level security;
alter table public.estoque          enable row level security;

drop policy if exists "catálogo: ler produtos ativos" on public.produtos;
create policy "catálogo: ler produtos ativos" on public.produtos
  for select to anon, authenticated using (ativo);

drop policy if exists "catálogo: ler cores" on public.produto_cores;
create policy "catálogo: ler cores" on public.produto_cores
  for select to anon, authenticated using (true);

drop policy if exists "catálogo: ler tamanhos" on public.produto_tamanhos;
create policy "catálogo: ler tamanhos" on public.produto_tamanhos
  for select to anon, authenticated using (true);

drop policy if exists "catálogo: ler estoque" on public.estoque;
create policy "catálogo: ler estoque" on public.estoque
  for select to anon, authenticated using (true);

revoke all on public.produtos, public.produto_cores, public.produto_tamanhos, public.estoque from anon, authenticated;
grant select on public.produtos, public.produto_cores, public.produto_tamanhos, public.estoque to anon, authenticated;
grant all on public.produtos, public.produto_cores, public.produto_tamanhos, public.estoque to service_role;

-- O servidor do site (chave secreta) também precisa ler perfis no futuro (pedidos).
grant all on public.profiles to service_role;

-- ---------- Baixar estoque (usado quando um pagamento for aprovado) ----------
-- Tira a quantidade só se houver o suficiente; devolve false se não houver.
-- Assim duas pessoas nunca compram a mesma última peça.

create or replace function public.baixar_estoque(p_produto text, p_cor text, p_tamanho text, p_quantidade integer)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  if p_quantidade is null or p_quantidade < 1 then
    return false;
  end if;
  update public.estoque
     set quantidade = quantidade - p_quantidade
   where produto = p_produto and cor = p_cor and tamanho = p_tamanho
     and quantidade >= p_quantidade;
  return found;
end;
$$;

revoke execute on function public.baixar_estoque(text, text, text, integer) from public, anon, authenticated;
grant execute on function public.baixar_estoque(text, text, text, integer) to service_role;

-- ---------- Pasta de fotos (Storage) ----------
-- Pública para leitura (as fotos aparecem no site); só você envia pelo painel.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('produtos', 'produtos', true, 5242880, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

-- ---------- Dados atuais da loja (só entram se ainda não existirem) ----------

insert into public.produtos (slug, nome, preco, selo, descricao, detalhes, ordem) values
  ('camiseta-oversized-001', 'CAMISETA OVERSIZED - 001', 129.00, '100% ALGODÃO',
   'A Camisa 001 marca o início da nossa história, representando a primeira ideia que ganhou forma e se transformou em algo maior. Confeccionada em tecido 100% algodão, com modelagem oversized para um caimento mais amplo e confortável, a peça conta com estampa em silk, que proporciona maior durabilidade.',
   array['100% algodão', 'Modelagem oversized', 'Estampa em silk', 'Peças limitadas do Drop 01'], 1),
  ('camiseta-oversized-002', 'CAMISETA OVERSIZED - 002', 129.00, '100% ALGODÃO',
   'A Camisa 002 aposta nos detalhes. Confeccionada em tecido 100% algodão, com modelagem oversized que proporciona um caimento amplo e confortável, a peça apresenta uma estampa bordada em tamanho reduzido, que agrega personalidade e acabamento.',
   array['100% algodão', 'Modelagem oversized', 'Estampa bordada', 'Peças limitadas do Drop 01'], 2)
on conflict (slug) do nothing;

insert into public.produto_cores (produto, cor, nome, cor_hex, foto_frente, foto_costas, ordem) values
  ('camiseta-oversized-001', 'preta',  'Preta',  '#000000', '/images/001-preta.webp',  '/images/costas-preta.webp',  1),
  ('camiseta-oversized-001', 'branca', 'Branca', '#F1F1F1', '/images/001-branca.webp', '/images/costas-branca.webp', 2),
  ('camiseta-oversized-002', 'preta',  'Preta',  '#000000', '/images/002-preta.webp',  '/images/costas-preta.webp',  1),
  ('camiseta-oversized-002', 'branca', 'Branca', '#F1F1F1', '/images/002-branca.webp', '/images/costas-branca.webp', 2)
on conflict (produto, cor) do nothing;

insert into public.produto_tamanhos (produto, tamanho, largura_cm, comprimento_cm, ordem) values
  ('camiseta-oversized-001', 'P', 54, 70, 1),
  ('camiseta-oversized-001', 'M', 58, 74, 2),
  ('camiseta-oversized-001', 'G', 62, 78, 3),
  ('camiseta-oversized-002', 'P', 54, 70, 1),
  ('camiseta-oversized-002', 'M', 58, 74, 2),
  ('camiseta-oversized-002', 'G', 62, 78, 3)
on conflict (produto, tamanho) do nothing;

insert into public.estoque (produto, cor, tamanho, quantidade) values
  ('camiseta-oversized-001', 'preta',  'P', 4), ('camiseta-oversized-001', 'preta',  'M', 7), ('camiseta-oversized-001', 'preta',  'G', 8),
  ('camiseta-oversized-001', 'branca', 'P', 6), ('camiseta-oversized-001', 'branca', 'M', 8), ('camiseta-oversized-001', 'branca', 'G', 5),
  ('camiseta-oversized-002', 'preta',  'P', 3), ('camiseta-oversized-002', 'preta',  'M', 6), ('camiseta-oversized-002', 'preta',  'G', 7),
  ('camiseta-oversized-002', 'branca', 'P', 5), ('camiseta-oversized-002', 'branca', 'M', 9), ('camiseta-oversized-002', 'branca', 'G', 6)
on conflict (produto, cor, tamanho) do nothing;
