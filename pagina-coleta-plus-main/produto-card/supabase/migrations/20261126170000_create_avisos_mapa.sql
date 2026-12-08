create table if not exists public.avisos_mapa (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  descricao text not null,
  tipo text not null check (
    tipo in ('atraso', 'interrompida', 'alteracao', 'normal')
  ),
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  bairro text not null,
  criado_em timestamptz not null default now(),
  criado_por uuid default auth.uid()
    references auth.users (id) on delete set null
);

alter table public.avisos_mapa enable row level security;

drop policy if exists "Public can read map notices"
  on public.avisos_mapa;
create policy "Public can read map notices"
  on public.avisos_mapa
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Administrators can insert map notices"
  on public.avisos_mapa;
create policy "Administrators can insert map notices"
  on public.avisos_mapa
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.administradores
      where usuario_id = (select auth.uid())
    )
  );

drop policy if exists "Administrators can update map notices"
  on public.avisos_mapa;
create policy "Administrators can update map notices"
  on public.avisos_mapa
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.administradores
      where usuario_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.administradores
      where usuario_id = (select auth.uid())
    )
  );

drop policy if exists "Administrators can delete map notices"
  on public.avisos_mapa;
create policy "Administrators can delete map notices"
  on public.avisos_mapa
  for delete
  to authenticated
  using (
    exists (
      select 1
      from public.administradores
      where usuario_id = (select auth.uid())
    )
  );

grant select on public.avisos_mapa to anon, authenticated;
grant insert, update, delete on public.avisos_mapa to authenticated;

do $$
begin
  if exists (
    select 1
    from pg_publication
    where pubname = 'supabase_realtime'
  ) and not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'avisos_mapa'
  ) then
    alter publication supabase_realtime
      add table public.avisos_mapa;
  end if;
end
$$;
