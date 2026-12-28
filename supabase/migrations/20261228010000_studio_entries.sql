-- Entries: a published app can send what a visitor typed to the person who made the app.
-- Additive and safe to run more than once. Needs the earlier Studio files.
--
--   * Off until the maker switches it on for one app.
--   * The website shows each visitor exactly what will be sent and asks first.
--   * Anyone can add an entry to a live app that collects them. Only the maker can read or delete them.
--   * Limits stop a flood: 10 a minute and 200 a day for each app, 500 kept for each app, 2,000 for each maker.

alter table public.lv_studio_projects add column if not exists collects boolean not null default false;

create table if not exists public.lv_studio_entries (
  id bigint generated always as identity primary key,
  project_id uuid not null references public.lv_studio_projects (id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 6000),
  created_at timestamptz not null default now()
);
create index if not exists lv_studio_entries_project on public.lv_studio_entries (project_id, created_at desc);
alter table public.lv_studio_entries enable row level security;
revoke all on public.lv_studio_entries from public, anon, authenticated;
grant select, delete on public.lv_studio_entries to authenticated;

drop policy if exists lv_studio_entries_read on public.lv_studio_entries;
create policy lv_studio_entries_read on public.lv_studio_entries for select to authenticated
  using (exists (select 1 from public.lv_studio_projects p where p.id = project_id and p.user_id = (select auth.uid())));
drop policy if exists lv_studio_entries_delete on public.lv_studio_entries;
create policy lv_studio_entries_delete on public.lv_studio_entries for delete to authenticated
  using (exists (select 1 from public.lv_studio_projects p where p.id = project_id and p.user_id = (select auth.uid())));

create or replace function public.lv_studio_collect(p_project uuid, p_on boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.lv_studio_projects set collects = coalesce(p_on, false) where id = p_project and user_id = auth.uid();
  if not found then raise exception 'not_found'; end if;
  return coalesce(p_on, false);
end; $$;

-- Returns saved | closed | bad | busy | full
create or replace function public.lv_public_submit(p_slug text, p_data jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare v_p public.lv_studio_projects;
begin
  if p_data is null or jsonb_typeof(p_data) <> 'object' or octet_length(p_data::text) > 6000 then return 'bad'; end if;
  if (select count(*) not between 1 and 20 or bool_or(jsonb_typeof(value) <> 'string' or char_length(key) not between 1 and 60)
      from jsonb_each(p_data)) then return 'bad'; end if;

  -- The lock makes entries for one app wait their turn, so the limits cannot be raced past.
  select * into v_p from public.lv_studio_projects
    where slug = p_slug and published_at is not null and removed_at is null and collects for update;
  if v_p.id is null then return 'closed'; end if;
  if (select count(*) from public.lv_studio_entries where project_id = v_p.id and created_at > now() - interval '1 minute') >= 10
    or (select count(*) from public.lv_studio_entries where project_id = v_p.id and created_at > now() - interval '1 day') >= 200 then return 'busy'; end if;
  if (select count(*) from public.lv_studio_entries where project_id = v_p.id) >= 500
    or (select count(*) from public.lv_studio_entries e join public.lv_studio_projects p on p.id = e.project_id where p.user_id = v_p.user_id) >= 2000 then return 'full'; end if;

  insert into public.lv_studio_entries (project_id, data) values (v_p.id, p_data);
  return 'saved';
end; $$;

-- Same as before, plus whether the app collects entries.
create or replace function public.lv_public_project(p_slug text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('title', p.title, 'description', p.description, 'html', p.published_html,
      'published_at', p.published_at, 'collects', p.collects,
      'builder', (select jsonb_build_object('handle', b.handle, 'name', b.display_name)
                  from public.lv_builders b where b.user_id = p.user_id and b.is_public))
  from public.lv_studio_projects p
  where p.slug = p_slug and p.published_at is not null and p.removed_at is null;
$$;

revoke all on function public.lv_studio_collect(uuid, boolean), public.lv_public_submit(text, jsonb),
  public.lv_public_project(text) from public, anon, authenticated;
grant execute on function public.lv_studio_collect(uuid, boolean) to authenticated;
grant execute on function public.lv_public_submit(text, jsonb), public.lv_public_project(text) to anon, authenticated;
