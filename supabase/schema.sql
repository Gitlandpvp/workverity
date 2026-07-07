-- =============================================================
-- Esquema de la plataforma de empleo (Supabase / PostgreSQL)
-- Ejecútalo en: Supabase Dashboard > SQL Editor > New query > Run
-- =============================================================

-- 1) PERFILES ---------------------------------------------------
-- Se crea automáticamente una fila por cada usuario de auth.users.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null check (role in ('company', 'candidate')),
  full_name text not null default '',
  company_name text,
  company_website text,
  headline text,
  bio text,
  location text,
  created_at timestamptz not null default now()
);

-- 2) OFERTAS DE EMPLEO -----------------------------------------
create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null default '',
  location text not null default '',
  employment_type text not null default 'full_time'
    check (employment_type in ('full_time','part_time','contract','internship','remote')),
  salary_min integer,
  salary_max integer,
  created_at timestamptz not null default now()
);
create index if not exists jobs_company_id_idx on public.jobs(company_id);
create index if not exists jobs_created_at_idx on public.jobs(created_at desc);

-- 3) CANDIDATURAS ----------------------------------------------
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  candidate_id uuid not null references public.profiles(id) on delete cascade,
  cover_letter text,
  status text not null default 'pending'
    check (status in ('pending','reviewing','accepted','rejected')),
  created_at timestamptz not null default now(),
  unique (job_id, candidate_id) -- un candidato solo aplica una vez por oferta
);
create index if not exists applications_job_id_idx on public.applications(job_id);
create index if not exists applications_candidate_id_idx on public.applications(candidate_id);

-- 4) TRIGGER: crear perfil al registrarse ----------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, role, full_name, company_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'candidate'),
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.raw_user_meta_data->>'company_name'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 5) ROW LEVEL SECURITY ----------------------------------------
alter table public.profiles enable row level security;
alter table public.jobs enable row level security;
alter table public.applications enable row level security;

-- PERFILES: cualquiera autenticado puede leer (para ver datos de empresa/candidato);
-- cada quien solo edita el suyo.
drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles
  for select using (true);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- OFERTAS: lectura pública; solo la empresa dueña crea/edita/borra.
drop policy if exists "jobs_select" on public.jobs;
create policy "jobs_select" on public.jobs
  for select using (true);

drop policy if exists "jobs_insert_own" on public.jobs;
create policy "jobs_insert_own" on public.jobs
  for insert with check (auth.uid() = company_id);

drop policy if exists "jobs_update_own" on public.jobs;
create policy "jobs_update_own" on public.jobs
  for update using (auth.uid() = company_id);

drop policy if exists "jobs_delete_own" on public.jobs;
create policy "jobs_delete_own" on public.jobs
  for delete using (auth.uid() = company_id);

-- CANDIDATURAS:
--  - el candidato ve y crea las suyas
--  - la empresa ve las candidaturas de sus ofertas y actualiza su estado
drop policy if exists "applications_select_candidate" on public.applications;
create policy "applications_select_candidate" on public.applications
  for select using (auth.uid() = candidate_id);

drop policy if exists "applications_select_company" on public.applications;
create policy "applications_select_company" on public.applications
  for select using (
    exists (select 1 from public.jobs j where j.id = job_id and j.company_id = auth.uid())
  );

drop policy if exists "applications_insert_candidate" on public.applications;
create policy "applications_insert_candidate" on public.applications
  for insert with check (auth.uid() = candidate_id);

drop policy if exists "applications_update_company" on public.applications;
create policy "applications_update_company" on public.applications
  for update using (
    exists (select 1 from public.jobs j where j.id = job_id and j.company_id = auth.uid())
  );
