-- ============================================================
-- EL AGREGADOR — Supabase Schema
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- ============================================================

-- Habilitar extensiones
create extension if not exists "uuid-ossp";

-- ============================================================
-- TABLA: profiles
-- Extiende auth.users con datos adicionales del usuario
-- ============================================================
create table public.profiles (
  id          uuid references auth.users(id) on delete cascade primary key,
  email       text not null,
  full_name   text,
  created_at  timestamptz default now() not null
);

-- Trigger para crear profile automáticamente al registrarse
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', '')
  );
  -- Crear suscripción free por defecto
  insert into public.subscriptions (user_id, plan) values (new.id, 'free');
  -- Crear preferencias por defecto
  insert into public.preferences (user_id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- TABLA: subscriptions
-- ============================================================
create table public.subscriptions (
  id                      uuid default gen_random_uuid() primary key,
  user_id                 uuid references public.profiles(id) on delete cascade not null unique,
  plan                    text not null default 'free' check (plan in ('free', 'premium')),
  stripe_customer_id      text unique,
  stripe_subscription_id  text unique,
  stripe_price_id         text,
  status                  text default 'active' check (status in ('active', 'canceled', 'past_due', 'trialing', 'incomplete')),
  current_period_end      timestamptz,
  created_at              timestamptz default now() not null,
  updated_at              timestamptz default now() not null
);

-- ============================================================
-- TABLA: preferences
-- Configuración personalizada del usuario
-- ============================================================
create table public.preferences (
  id              uuid default gen_random_uuid() primary key,
  user_id         uuid references public.profiles(id) on delete cascade not null unique,
  newspapers      text[] default array['lavanguardia','larazon','elpais','abc'] not null,
  format          text default 'html' check (format in ('html', 'simplified', 'plain')),
  delivery_hour   int default 7 check (delivery_hour >= 0 and delivery_hour <= 23),
  active          boolean default true not null,
  created_at      timestamptz default now() not null,
  updated_at      timestamptz default now() not null
);

-- ============================================================
-- TABLA: editions
-- HTML generado cada día
-- ============================================================
create table public.editions (
  id                    uuid default gen_random_uuid() primary key,
  date                  date not null unique,
  content_html          text not null,
  topics_count          int default 8,
  newspapers_included   text[] default array['lavanguardia','larazon','elpais','abc'],
  generated_at          timestamptz default now() not null,
  generation_notes      text
);

create index editions_date_idx on public.editions(date desc);

-- ============================================================
-- TABLA: email_log
-- Registro de emails enviados
-- ============================================================
create table public.email_log (
  id              uuid default gen_random_uuid() primary key,
  user_id         uuid references public.profiles(id) on delete cascade not null,
  edition_date    date not null,
  sent_at         timestamptz default now() not null,
  status          text default 'sent' check (status in ('sent', 'failed', 'bounced', 'skipped')),
  resend_id       text,
  error_message   text
);

create index email_log_user_idx on public.email_log(user_id, sent_at desc);
create index email_log_date_idx on public.email_log(edition_date);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

-- profiles
alter table public.profiles enable row level security;
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

-- subscriptions
alter table public.subscriptions enable row level security;
create policy "Users can view own subscription" on public.subscriptions
  for select using (auth.uid() = user_id);

-- preferences
alter table public.preferences enable row level security;
create policy "Users can view own preferences" on public.preferences
  for select using (auth.uid() = user_id);
create policy "Users can update own preferences" on public.preferences
  for update using (auth.uid() = user_id);

-- editions (visible para todos los autenticados)
alter table public.editions enable row level security;
create policy "Authenticated users can view editions" on public.editions
  for select using (auth.role() = 'authenticated');

-- email_log
alter table public.email_log enable row level security;
create policy "Users can view own email log" on public.email_log
  for select using (auth.uid() = user_id);

-- ============================================================
-- FUNCIÓN: updated_at automático
-- ============================================================
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

create trigger set_subscriptions_updated_at before update on public.subscriptions
  for each row execute function public.set_updated_at();
create trigger set_preferences_updated_at before update on public.preferences
  for each row execute function public.set_updated_at();

-- ============================================================
-- NEWSPAPERS DISPONIBLES (referencia)
-- free: lavanguardia, larazon, elpais, abc
-- premium: + elmundo, elespanol, publico, elcorreo, lavoz, ara
-- ============================================================
