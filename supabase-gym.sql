-- =============================================
-- MI RUTINA — tablas de la app de gimnasio
-- Pegá esto en Supabase → SQL Editor → Run (se puede correr más de una vez)
-- =============================================

-- Rutina actual + rutinas anteriores (una fila por usuario, el plan va como JSON).
create table if not exists public.gym_plans (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan jsonb not null,
  updated_at timestamptz default now()
);

-- Un entrenamiento guardado: fecha, día de la rutina y las series de cada ejercicio.
--   id      : 's-<fecha>-<rutina>-d<día>' (lo arma la app, así volver a guardar el mismo día lo actualiza)
--   entries : [{ ex: id del ejercicio, sets: [{ w: kg, r: reps, rir: reps en reserva o null }] }]
create table if not exists public.gym_sessions (
  user_id uuid references auth.users(id) on delete cascade not null,
  id text not null,
  date text not null,
  day int not null,
  day_name text,
  routine text,
  entries jsonb not null,
  saved_at bigint,
  updated_at timestamptz default now(),
  primary key (user_id, id)
);
create index if not exists gym_sessions_user_date on public.gym_sessions (user_id, date);

alter table public.gym_plans enable row level security;
alter table public.gym_sessions enable row level security;

-- Cada usuario ve y modifica solo lo suyo.
drop policy if exists "Own gym_plans" on public.gym_plans;
create policy "Own gym_plans" on public.gym_plans
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Own gym_sessions" on public.gym_sessions;
create policy "Own gym_sessions" on public.gym_sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
