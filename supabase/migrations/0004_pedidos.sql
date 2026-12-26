-- =============================================================
-- 0004 — Pedidos: compra, reserva de estoque e cupons
-- Cole tudo no Supabase: SQL Editor → New query → Run.
-- Pode rodar de novo sem problema (não apaga dados).
--
-- Como funciona:
--   1. O cliente clica em "Pagar": criar_pedido() tira as peças do estoque (reserva).
--   2. Pagou: confirmar_pagamento() marca o pedido como "pago".
--   3. Não pagou a tempo: expirar_reservas() devolve as peças ao estoque.
-- Só o servidor do site executa estas funções.
-- =============================================================

-- ---------- Cupons ----------

create table if not exists public.cupons (
  codigo            text primary key check (codigo = upper(codigo) and codigo ~ '^[A-Z0-9]{3,20}$'),
  percentual        integer not null check (percentual between 1 and 90),
  primeira_compra   boolean not null default true,
  ativo             boolean not null default true
);
comment on table  public.cupons is 'Cupons de desconto. O desconto vale para os produtos, não para o frete.';
comment on column public.cupons.primeira_compra is 'Marcado: só vale para CPF que ainda não comprou.';
comment on column public.cupons.ativo is 'Desmarque para desligar o cupom sem apagar.';

insert into public.cupons (codigo, percentual) values ('DENGUS05', 5) on conflict (codigo) do nothing;

-- ---------- Pedidos ----------

create table if not exists public.pedidos (
  id                uuid primary key default gen_random_uuid(),
  numero            bigint generated always as identity (start with 1001) unique,
  status            text not null default 'aguardando' check (status in
                      ('aguardando', 'pago', 'enviado', 'entregue', 'expirado', 'cancelado', 'estornar', 'estornado')),
  usuario           uuid references auth.users (id) on delete set null,
  nome              text not null,
  email             text not null,
  cpf               text not null check (cpf ~ '^[0-9]{11}$'),
  telefone          text not null check (telefone ~ '^[0-9]{10,11}$'),
  cep               text not null check (cep ~ '^[0-9]{8}$'),
  rua               text not null,
  numero_endereco   text not null,
  complemento       text not null default '',
  bairro            text not null,
  cidade            text not null,
  uf                text not null check (uf ~ '^[A-Z]{2}$'),
  frete_servico     integer not null,
  frete_nome        text not null,
  frete_prazo_dias  integer not null,
  cupom             text,
  subtotal_centavos integer not null check (subtotal_centavos > 0),
  desconto_centavos integer not null default 0 check (desconto_centavos >= 0),
  frete_centavos    integer not null check (frete_centavos >= 0),
  total_centavos    integer not null check (total_centavos > 0),
  reserva_ate       timestamptz not null,
  mp_preferencia    text,
  mp_link           text,
  mp_pagamento      text,
  pago_em           timestamptz,
  codigo_rastreio   text,
  criado_em         timestamptz not null default now(),
  atualizado_em     timestamptz not null default now()
);
comment on table  public.pedidos is 'Pedidos da loja. Contém dados pessoais: não compartilhe.';
comment on column public.pedidos.status is
  'aguardando = esperando pagamento; pago = separar e enviar; enviado / entregue = você muda à mão; expirado / cancelado = não pagou; estornar = pagou tarde e a peça acabou, devolver o dinheiro; estornado = dinheiro devolvido';
comment on column public.pedidos.codigo_rastreio is 'Preencha ao postar: aparece para o cliente.';

create index if not exists pedidos_cpf_idx on public.pedidos (cpf);
create index if not exists pedidos_usuario_idx on public.pedidos (usuario);
create index if not exists pedidos_reserva_idx on public.pedidos (reserva_ate) where status = 'aguardando';

-- Cópia do produto no momento da compra: mudar o catálogo não altera pedidos antigos.
create table if not exists public.pedido_itens (
  pedido            uuid not null references public.pedidos (id) on delete cascade,
  produto           text not null,
  cor               text not null,
  tamanho           text not null,
  nome              text not null,
  cor_nome          text not null,
  preco_centavos    integer not null check (preco_centavos > 0),
  quantidade        integer not null check (quantidade > 0),
  primary key (pedido, produto, cor, tamanho)
);

drop trigger if exists pedidos_set_updated_at on public.pedidos;
create trigger pedidos_set_updated_at before update on public.pedidos
  for each row execute function public.set_atualizado_em();

-- ---------- Segurança ----------

alter table public.cupons enable row level security;
alter table public.pedidos enable row level security;
alter table public.pedido_itens enable row level security;

revoke all on public.cupons, public.pedidos, public.pedido_itens from anon, authenticated;
grant select on public.pedidos, public.pedido_itens to authenticated;
grant all on public.cupons, public.pedidos, public.pedido_itens to service_role;

-- Cliente logado só enxerga os próprios pedidos.
drop policy if exists "pedidos: ler os próprios" on public.pedidos;
create policy "pedidos: ler os próprios" on public.pedidos for select to authenticated
  using ((select auth.uid()) = usuario);

drop policy if exists "itens: ler os próprios" on public.pedido_itens;
create policy "itens: ler os próprios" on public.pedido_itens for select to authenticated
  using (exists (select 1 from public.pedidos p where p.id = pedido and p.usuario = (select auth.uid())));

-- ---------- Funções ----------

-- Devolve ao estoque as peças de um pedido.
create or replace function public.devolver_itens(p_pedido uuid)
returns void
language sql
set search_path = ''
as $$
  update public.estoque e
     set quantidade = e.quantidade + i.quantidade
    from public.pedido_itens i
   where i.pedido = p_pedido
     and e.produto = i.produto and e.cor = i.cor and e.tamanho = i.tamanho;
$$;

-- Libera as reservas vencidas. Retorna quantos pedidos expiraram.
create or replace function public.expirar_reservas()
returns integer
language plpgsql
set search_path = ''
as $$
declare
  v_id uuid;
  v_total integer := 0;
begin
  for v_id in
    select id from public.pedidos
     where status = 'aguardando' and reserva_ate < now()
     order by id
     for update skip locked
  loop
    perform public.devolver_itens(v_id);
    update public.pedidos set status = 'expirado' where id = v_id;
    v_total := v_total + 1;
  end loop;
  return v_total;
end;
$$;

-- Cancela um pedido ainda não pago (ex.: o cliente voltou e refez a compra).
create or replace function public.cancelar_pedido(p_pedido uuid)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  update public.pedidos set status = 'cancelado' where id = p_pedido and status = 'aguardando';
  if not found then
    return false;
  end if;
  perform public.devolver_itens(p_pedido);
  return true;
end;
$$;

-- Cria o pedido e reserva as peças, tudo ou nada.
-- Os preços vêm das tabelas; p_total_esperado é o valor que o cliente viu na tela.
create or replace function public.criar_pedido(
  p_cliente jsonb,
  p_itens jsonb,
  p_cupom text,
  p_total_esperado integer
)
returns table (id uuid, numero bigint, total_centavos integer)
language plpgsql
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_id uuid;
  v_numero bigint;
  v_item record;
  v_subtotal integer := 0;
  v_desconto integer := 0;
  v_frete integer := (p_cliente ->> 'frete_centavos')::integer;
  v_total integer;
  v_cpf text := p_cliente ->> 'cpf';
  v_cupom public.cupons;
  v_preco integer;
  v_nome text;
  v_cor_nome text;
begin
  perform public.expirar_reservas();

  -- Um pedido por vez para o mesmo CPF: o cupom não pode ser usado duas vezes ao mesmo tempo.
  perform pg_advisory_xact_lock(hashtextextended('pedido:' || v_cpf, 0));

  if (select count(*) from public.pedidos where cpf = v_cpf and status = 'aguardando') >= 3 then
    raise exception 'MUITOS_PENDENTES';
  end if;

  insert into public.pedidos as p (
    usuario, nome, email, cpf, telefone, cep, rua, numero_endereco, complemento, bairro, cidade, uf,
    frete_servico, frete_nome, frete_prazo_dias, frete_centavos,
    subtotal_centavos, total_centavos, reserva_ate
  ) values (
    (p_cliente ->> 'usuario')::uuid, p_cliente ->> 'nome', p_cliente ->> 'email', v_cpf, p_cliente ->> 'telefone',
    p_cliente ->> 'cep', p_cliente ->> 'rua', p_cliente ->> 'numero_endereco',
    coalesce(p_cliente ->> 'complemento', ''), p_cliente ->> 'bairro', p_cliente ->> 'cidade', p_cliente ->> 'uf',
    (p_cliente ->> 'frete_servico')::integer, p_cliente ->> 'frete_nome', (p_cliente ->> 'frete_prazo_dias')::integer, v_frete,
    1, 1, now() + interval '35 minutes'
  ) returning p.id, p.numero into v_id, v_numero;

  -- Sempre na mesma ordem, para duas compras simultâneas não travarem uma à outra.
  for v_item in
    select x.produto, x.cor, x.tamanho, sum(x.quantidade)::integer as quantidade
      from jsonb_to_recordset(p_itens) as x(produto text, cor text, tamanho text, quantidade integer)
     group by x.produto, x.cor, x.tamanho
     order by x.produto, x.cor, x.tamanho
  loop
    select round(p.preco * 100)::integer, p.nome, c.nome into v_preco, v_nome, v_cor_nome
      from public.produtos p join public.produto_cores c on c.produto = p.slug and c.cor = v_item.cor
     where p.slug = v_item.produto and p.ativo;
    if not found or not public.baixar_estoque(v_item.produto, v_item.cor, v_item.tamanho, v_item.quantidade) then
      raise exception 'SEM_ESTOQUE:%', concat_ws(' / ', coalesce(v_nome, v_item.produto), coalesce(v_cor_nome, v_item.cor), v_item.tamanho);
    end if;
    insert into public.pedido_itens (pedido, produto, cor, tamanho, nome, cor_nome, preco_centavos, quantidade)
    values (v_id, v_item.produto, v_item.cor, v_item.tamanho, v_nome, v_cor_nome, v_preco, v_item.quantidade);
    v_subtotal := v_subtotal + v_preco * v_item.quantidade;
  end loop;

  if v_subtotal = 0 then
    raise exception 'SACOLA_VAZIA';
  end if;

  if coalesce(p_cupom, '') <> '' then
    select * into v_cupom from public.cupons where codigo = p_cupom and ativo;
    if not found then
      raise exception 'CUPOM_INVALIDO';
    end if;
    -- Vale para quem ainda não comprou; um pedido em aberto com cupom também conta.
    if v_cupom.primeira_compra and exists (
      select 1 from public.pedidos
       where cpf = v_cpf and id <> v_id
         and (status in ('pago', 'enviado', 'entregue') or (status = 'aguardando' and cupom is not null))
    ) then
      raise exception 'CUPOM_USADO';
    end if;
    v_desconto := round(v_subtotal * v_cupom.percentual / 100.0);
  end if;

  v_total := v_subtotal - v_desconto + v_frete;
  if v_total <> p_total_esperado then
    raise exception 'TOTAL_MUDOU';
  end if;

  update public.pedidos
     set subtotal_centavos = v_subtotal, desconto_centavos = v_desconto, total_centavos = v_total,
         cupom = nullif(p_cupom, '')
   where id = v_id;

  return query select v_id, v_numero, v_total;
end;
$$;

-- Cliente gerou um Pix: guarda a peça até o Pix vencer (criação + 65 min, com folga).
create or replace function public.estender_reserva(p_pedido uuid)
returns void
language sql
set search_path = ''
as $$
  update public.pedidos
     set reserva_ate = greatest(reserva_ate, criado_em + interval '70 minutes')
   where id = p_pedido and status = 'aguardando';
$$;

-- Registra um pagamento aprovado. Retorna o que o site deve fazer:
--   'pago'      → venda confirmada agora
--   'ja_pago'   → aviso repetido, nada a fazer
--   'estornar'  → chegou tarde e a peça acabou: devolver o dinheiro
--   'duplicado' → segundo pagamento do mesmo pedido: devolver este pagamento
--   'ignorar'   → pedido inexistente ou já devolvido
create or replace function public.confirmar_pagamento(p_pedido uuid, p_pagamento text)
returns text
language plpgsql
set search_path = ''
as $$
declare
  v public.pedidos;
  v_item record;
begin
  select * into v from public.pedidos where id = p_pedido for update;
  if not found then
    return 'ignorar';
  end if;

  if v.mp_pagamento is not null and v.mp_pagamento <> p_pagamento then
    return 'duplicado';
  end if;
  if v.status in ('pago', 'enviado', 'entregue') then
    return 'ja_pago';
  end if;
  if v.status = 'estornar' then
    return 'estornar';
  end if;
  if v.status = 'estornado' then
    return 'ignorar';
  end if;

  -- Reserva já liberada: só confirma se ainda houver todas as peças.
  if v.status in ('expirado', 'cancelado') then
    begin
      for v_item in
        select * from public.pedido_itens where pedido = p_pedido order by produto, cor, tamanho
      loop
        if not public.baixar_estoque(v_item.produto, v_item.cor, v_item.tamanho, v_item.quantidade) then
          raise exception 'SEM_ESTOQUE';
        end if;
      end loop;
    exception when raise_exception then
      update public.pedidos set status = 'estornar', mp_pagamento = p_pagamento where id = p_pedido;
      return 'estornar';
    end;
  end if;

  update public.pedidos set status = 'pago', mp_pagamento = p_pagamento, pago_em = now() where id = p_pedido;
  return 'pago';
end;
$$;

-- Dinheiro devolvido (automaticamente ou por você no Mercado Pago).
-- O estoque não volta sozinho: some a peça à mão quando ela chegar de volta.
create or replace function public.marcar_estornado(p_pedido uuid, p_pagamento text)
returns void
language sql
set search_path = ''
as $$
  update public.pedidos set status = 'estornado'
   where id = p_pedido and mp_pagamento = p_pagamento and status in ('pago', 'enviado', 'entregue', 'estornar');
$$;

revoke execute on function
  public.devolver_itens(uuid), public.expirar_reservas(), public.cancelar_pedido(uuid),
  public.criar_pedido(jsonb, jsonb, text, integer), public.estender_reserva(uuid),
  public.confirmar_pagamento(uuid, text), public.marcar_estornado(uuid, text)
from public, anon, authenticated;
grant execute on function
  public.devolver_itens(uuid), public.expirar_reservas(), public.cancelar_pedido(uuid),
  public.criar_pedido(jsonb, jsonb, text, integer), public.estender_reserva(uuid),
  public.confirmar_pagamento(uuid, text), public.marcar_estornado(uuid, text)
to service_role;

-- ---------- Tarefa automática: libera reservas vencidas a cada minuto ----------

create extension if not exists pg_cron;
select cron.schedule('expirar-reservas', '* * * * *', 'select public.expirar_reservas()');
