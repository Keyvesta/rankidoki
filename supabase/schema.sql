-- =====================================================================
-- Rankidoki : schéma de base de données (Supabase / PostgreSQL)
-- À exécuter UNE fois dans Supabase > SQL Editor (copier-coller, Run).
-- Le script est idempotent : on peut le relancer sans casser l'existant.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Catégories (Football, Tennis, Vins...)
-- ---------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  slug_en text not null unique,
  name_fr text not null,
  name_en text not null,
  description_fr text,
  description_en text,
  icon text default '🏆',
  color text default '#7c3aed',
  sort_order int not null default 100,
  is_published boolean not null default false,
  sponsor_name text,
  sponsor_url text,
  sponsor_logo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Classements (ex : "Meilleur joueur de tous les temps")
-- ai_criteria est SECRET : jamais exposé côté public.
-- ---------------------------------------------------------------------
create table if not exists public.rankings (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete cascade,
  slug text not null unique,
  slug_en text not null unique,
  title_fr text not null,
  title_en text not null,
  description_fr text,
  description_en text,
  ai_criteria text,
  ai_generated_at timestamptz,
  ai_model text,
  duel_size int not null default 10 check (duel_size between 3 and 32),
  is_published boolean not null default false,
  is_featured boolean not null default false,
  sort_order int not null default 100,
  -- Naming sponsorisé : "Classement Betclic des meilleurs footballeurs"
  sponsor_name text,
  sponsor_url text,
  sponsor_logo_url text,
  sponsored_title_fr text,
  sponsored_title_en text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists rankings_category_idx on public.rankings(category_id);

-- ---------------------------------------------------------------------
-- Éléments classés (Zidane, Pétrus, Big Fernand...)
-- ---------------------------------------------------------------------
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  ranking_id uuid not null references public.rankings(id) on delete cascade,
  name text not null,
  name_en text,
  description_fr text,
  description_en text,
  image_url text,
  affiliate_url text,
  affiliate_label_fr text,
  affiliate_label_en text,
  -- Classement IA (figé, mis à jour depuis le back-office)
  ai_rank int,
  ai_score numeric(5,2),
  ai_comment_fr text,
  ai_comment_en text,
  -- Classement du peuple (Elo alimenté par chaque duel)
  elo numeric(8,2) not null default 1500,
  wins int not null default 0,
  losses int not null default 0,
  champion_count int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists items_ranking_idx on public.items(ranking_id);

-- ---------------------------------------------------------------------
-- Parties "King of the Hill" (une partie = une suite de duels)
-- ---------------------------------------------------------------------
create table if not exists public.runs (
  id uuid primary key default gen_random_uuid(),
  ranking_id uuid not null references public.rankings(id) on delete cascade,
  voter_hash text not null,
  ip_hash text not null,
  sequence uuid[] not null,
  step int not null default 1,           -- index (1-based) du challenger courant - 1
  champion_id uuid,
  last_action_at timestamptz not null default now(),
  completed_at timestamptz,
  locale text default 'fr',
  created_at timestamptz not null default now()
);
create index if not exists runs_ip_idx on public.runs(ip_hash, created_at desc);
create index if not exists runs_ranking_idx on public.runs(ranking_id, completed_at);

-- ---------------------------------------------------------------------
-- Duels (chaque clic de vote)
-- counted = false si le vote est ignoré pour l'Elo (doublon, fraude)
-- ---------------------------------------------------------------------
create table if not exists public.duels (
  id bigint generated always as identity primary key,
  run_id uuid references public.runs(id) on delete set null,
  ranking_id uuid not null references public.rankings(id) on delete cascade,
  winner_id uuid not null references public.items(id) on delete cascade,
  loser_id uuid not null references public.items(id) on delete cascade,
  pair_key text not null,
  voter_hash text not null,
  ip_hash text not null,
  counted boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists duels_voter_pair_idx on public.duels(voter_hash, pair_key);
create index if not exists duels_ip_idx on public.duels(ip_hash, created_at desc);
create index if not exists duels_created_idx on public.duels(created_at desc);

-- ---------------------------------------------------------------------
-- Suggestions des internautes (modérées avant publication)
-- ---------------------------------------------------------------------
create table if not exists public.suggestions (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('item', 'ranking', 'category')),
  ranking_id uuid references public.rankings(id) on delete cascade,
  category_id uuid references public.categories(id) on delete cascade,
  name text not null,
  details text,
  email text,
  locale text default 'fr',
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  ip_hash text,
  created_at timestamptz not null default now()
);
create index if not exists suggestions_status_idx on public.suggestions(status, created_at desc);

-- ---------------------------------------------------------------------
-- Demandes de sponsoring (naming de catégorie / classement)
-- ---------------------------------------------------------------------
create table if not exists public.sponsor_requests (
  id uuid primary key default gen_random_uuid(),
  ranking_id uuid references public.rankings(id) on delete set null,
  category_id uuid references public.categories(id) on delete set null,
  company text not null,
  contact_name text,
  email text not null,
  phone text,
  budget text,
  message text,
  locale text default 'fr',
  status text not null default 'new' check (status in ('new', 'contacted', 'won', 'lost')),
  ip_hash text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Sécurité : RLS activée partout, AUCUNE policy publique.
-- Seul le serveur Next.js (clé service_role) lit/écrit la base.
-- => les critères IA restent secrets, impossible de voter en direct.
-- ---------------------------------------------------------------------
alter table public.categories enable row level security;
alter table public.rankings enable row level security;
alter table public.items enable row level security;
alter table public.runs enable row level security;
alter table public.duels enable row level security;
alter table public.suggestions enable row level security;
alter table public.sponsor_requests enable row level security;

-- ---------------------------------------------------------------------
-- Démarrer une partie : tire N éléments au hasard, anti-spam par IP
-- ---------------------------------------------------------------------
create or replace function public.start_run(
  p_ranking_id uuid,
  p_voter text,
  p_ip text,
  p_locale text default 'fr'
) returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_size int;
  v_seq uuid[];
  v_run_id uuid;
  v_recent int;
begin
  select count(*) into v_recent
  from runs where ip_hash = p_ip and created_at > now() - interval '10 minutes';
  if v_recent >= 60 then
    raise exception 'rate_limited';
  end if;

  select duel_size into v_size from rankings where id = p_ranking_id and is_published;
  if v_size is null then
    raise exception 'ranking_not_found';
  end if;

  select array_agg(id) into v_seq from (
    select id from items
    where ranking_id = p_ranking_id and is_active
    order by random()
    limit v_size
  ) s;

  if v_seq is null or array_length(v_seq, 1) < 2 then
    raise exception 'not_enough_items';
  end if;

  insert into runs (ranking_id, voter_hash, ip_hash, sequence, step, champion_id, locale)
  values (p_ranking_id, p_voter, p_ip, v_seq, 1, v_seq[1], p_locale)
  returning id into v_run_id;

  return json_build_object('run_id', v_run_id, 'sequence', v_seq);
end;
$$;

-- ---------------------------------------------------------------------
-- Voter dans une partie : vérifie tout côté serveur, met à jour l'Elo
-- ---------------------------------------------------------------------
create or replace function public.play_vote(
  p_run_id uuid,
  p_voter text,
  p_ip text,
  p_winner uuid
) returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  r runs%rowtype;
  v_challenger uuid;
  v_loser uuid;
  v_pair text;
  v_counted boolean := true;
  v_ip_recent int;
  v_rw numeric;
  v_rl numeric;
  v_expected numeric;
  v_k numeric := 32;
  v_done boolean := false;
begin
  select * into r from runs where id = p_run_id for update;
  if not found then raise exception 'run_not_found'; end if;
  if r.voter_hash <> p_voter then raise exception 'forbidden'; end if;
  if r.completed_at is not null then raise exception 'run_completed'; end if;
  if r.created_at < now() - interval '2 hours' then raise exception 'run_expired'; end if;
  -- Un humain ne vote pas en moins de 0,35 s
  if now() - r.last_action_at < interval '350 milliseconds' then
    raise exception 'too_fast';
  end if;

  v_challenger := r.sequence[r.step + 1];
  if p_winner <> r.champion_id and p_winner <> v_challenger then
    raise exception 'invalid_choice';
  end if;
  v_loser := case when p_winner = r.champion_id then v_challenger else r.champion_id end;
  v_pair := least(p_winner::text, v_loser::text) || ':' || greatest(p_winner::text, v_loser::text);

  -- Un même votant ne compte qu'une fois par paire (anti bourrage)
  if exists (select 1 from duels where voter_hash = p_voter and pair_key = v_pair and counted) then
    v_counted := false;
  end if;
  -- Plafond par IP : 600 duels comptés par heure
  select count(*) into v_ip_recent from duels
  where ip_hash = p_ip and counted and created_at > now() - interval '1 hour';
  if v_ip_recent >= 600 then
    v_counted := false;
  end if;

  insert into duels (run_id, ranking_id, winner_id, loser_id, pair_key, voter_hash, ip_hash, counted)
  values (r.id, r.ranking_id, p_winner, v_loser, v_pair, p_voter, p_ip, v_counted);

  if v_counted then
    select elo into v_rw from items where id = p_winner;
    select elo into v_rl from items where id = v_loser;
    v_expected := 1 / (1 + power(10, (v_rl - v_rw) / 400.0));
    update items set elo = elo + v_k * (1 - v_expected), wins = wins + 1 where id = p_winner;
    update items set elo = elo - v_k * (1 - v_expected), losses = losses + 1 where id = v_loser;
  end if;

  if r.step + 1 >= array_length(r.sequence, 1) then
    v_done := true;
    update runs set champion_id = p_winner, step = r.step + 1, last_action_at = now(), completed_at = now()
    where id = r.id;
    update items set champion_count = champion_count + 1 where id = p_winner;
  else
    update runs set champion_id = p_winner, step = r.step + 1, last_action_at = now()
    where id = r.id;
  end if;

  return json_build_object(
    'done', v_done,
    'champion_id', p_winner,
    'step', r.step + 1,
    'counted', v_counted
  );
end;
$$;

-- Les fonctions ne sont appelables que par le serveur (service_role)
revoke all on function public.start_run(uuid, text, text, text) from public, anon, authenticated;
revoke all on function public.play_vote(uuid, text, text, uuid) from public, anon, authenticated;
grant execute on function public.start_run(uuid, text, text, text) to service_role;
grant execute on function public.play_vote(uuid, text, text, uuid) to service_role;

-- ---------------------------------------------------------------------
-- Stockage des images (bucket public "images")
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('images', 'images', true)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- v2 : paramètres (tarifs sponsoring), formule demandée, mentions légales sponsor
-- ---------------------------------------------------------------------
create table if not exists public.settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.settings enable row level security;

insert into public.settings (key, value) values ('sponsor_pricing', '{
  "ranking_week": 69,
  "ranking_month": 199,
  "category_week": 149,
  "category_month": 399,
  "quarter_discount_pct": 15,
  "launch_offer_enabled": true,
  "launch_offer_slots": 5,
  "cpm_eur": 25,
  "phase2_threshold": 50000,
  "monthly_pageviews": 0
}'::jsonb) on conflict (key) do nothing;

alter table public.sponsor_requests add column if not exists offer text;
alter table public.rankings add column if not exists sponsor_disclaimer_fr text;
alter table public.rankings add column if not exists sponsor_disclaimer_en text;
alter table public.categories add column if not exists sponsor_disclaimer_fr text;
alter table public.categories add column if not exists sponsor_disclaimer_en text;
