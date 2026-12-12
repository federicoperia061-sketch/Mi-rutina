-- =============================================
-- MI RUTINA — tablas de la app de gimnasio (proyecto gastos-rutina, sin login)
-- Pegá esto en Supabase → SQL Editor → Run (se puede correr más de una vez)
--
-- OJO: la app no tiene login. Cualquiera con la URL (o la key pública) puede leer y modificar.
-- La app usa siempre el mismo user_id (ver OWNER en src/App.jsx).
-- =============================================

-- Rutina actual + rutinas anteriores (una fila por usuario, el plan va como JSON).
create table if not exists public.gym_plans (
  user_id uuid primary key,
  plan jsonb not null,
  updated_at timestamptz default now()
);

-- Un entrenamiento guardado: fecha, día de la rutina y las series de cada ejercicio.
--   id      : 's-<fecha>-<rutina>-d<día>' (lo arma la app, así volver a guardar el mismo día lo actualiza)
--   entries : [{ ex: id del ejercicio, sets: [{ w: kg, r: reps, rir: reps en reserva o null }] }]
create table if not exists public.gym_sessions (
  user_id uuid not null,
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
grant select, insert, update, delete on public.gym_plans, public.gym_sessions to anon, authenticated;
drop policy if exists "App abierta" on public.gym_plans;
create policy "App abierta" on public.gym_plans for all to anon, authenticated using (true) with check (true);
drop policy if exists "App abierta" on public.gym_sessions;
create policy "App abierta" on public.gym_sessions for all to anon, authenticated using (true) with check (true);
