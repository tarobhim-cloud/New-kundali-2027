-- Run this SQL in your Supabase Dashboard → SQL Editor
-- Project: https://qufkoiiptzxhexqgslsi.supabase.co

-- 0. User table (matches /rest/v1/User endpoint; stores non-secret profile fields only)
create table if not exists public."User" (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text not null check (char_length(trim(full_name)) between 2 and 100),
  mobile_number text not null check (mobile_number ~ '^\+?[0-9]{10,15}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Ensure missing columns exist if the "User" table was created earlier in Table Editor
alter table public."User" add column if not exists full_name text;
alter table public."User" add column if not exists mobile_number text;
alter table public."User" add column if not exists updated_at timestamptz not null default now();

alter table public."User" enable row level security;

drop policy if exists "Users can view their own User row" on public."User";
create policy "Users can view their own User row"
  on public."User" for select
  using (auth.uid() = id);

drop policy if exists "Users can insert their own User row" on public."User";
create policy "Users can insert their own User row"
  on public."User" for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update their own User row" on public."User";
create policy "Users can update their own User row"
  on public."User" for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 1. User Profiles table (stores full name & mobile number per authenticated user)
create table if not exists public.user_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null check (char_length(trim(full_name)) between 2 and 100),
  mobile_number text not null check (mobile_number ~ '^\+?[0-9]{10,15}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_profiles enable row level security;

drop policy if exists "Users can view their own profile" on public.user_profiles;
create policy "Users can view their own profile"
  on public.user_profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can insert their own profile" on public.user_profiles;
create policy "Users can insert their own profile"
  on public.user_profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.user_profiles;
create policy "Users can update their own profile"
  on public.user_profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Automatically populate user_profiles AND "User" when a user signs up (even before email verification)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  v_name text;
  v_mobile text;
begin
  v_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1));
  v_mobile := regexp_replace(coalesce(new.raw_user_meta_data ->> 'mobile_number', ''), '[^0-9+]', '', 'g');

  if v_mobile ~ '^\+?[0-9]{10,15}$' then
    begin
      insert into public.user_profiles (id, email, full_name, mobile_number)
      values (new.id, coalesce(new.email, ''), v_name, v_mobile)
      on conflict (id) do update
        set email = excluded.email,
            full_name = excluded.full_name,
            mobile_number = excluded.mobile_number,
            updated_at = now();
    exception when others then
      null;
    end;

    begin
      insert into public."User" (id, email, full_name, mobile_number)
      values (new.id, coalesce(new.email, ''), v_name, v_mobile)
      on conflict (id) do update
        set email = excluded.email,
            full_name = excluded.full_name,
            mobile_number = excluded.mobile_number,
            updated_at = now();
    exception when others then
      null;
    end;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Saved Kundli / Varshphal Client Records table
create table if not exists public.kundli_profiles (
  id text not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 120),
  gender text not null check (gender in ('male', 'female', 'other')),
  birth_date text not null check (birth_date ~ '^\d{4}-\d{2}-\d{2}$'),
  birth_time text not null check (birth_time ~ '^\d{2}:\d{2}(:\d{2})?$'),
  city text not null check (char_length(trim(city)) between 1 and 200),
  lat double precision not null check (lat between -90 and 90),
  lon double precision not null check (lon between -180 and 180),
  tz_offset double precision not null check (tz_offset between -14 and 14),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create index if not exists kundli_profiles_user_updated_idx
  on public.kundli_profiles (user_id, updated_at desc);

alter table public.kundli_profiles enable row level security;

drop policy if exists "Users can view their own saved clients" on public.kundli_profiles;
create policy "Users can view their own saved clients"
  on public.kundli_profiles for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own saved clients" on public.kundli_profiles;
create policy "Users can insert their own saved clients"
  on public.kundli_profiles for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own saved clients" on public.kundli_profiles;
create policy "Users can update their own saved clients"
  on public.kundli_profiles for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own saved clients" on public.kundli_profiles;
create policy "Users can delete their own saved clients"
  on public.kundli_profiles for delete
  using (auth.uid() = user_id);
