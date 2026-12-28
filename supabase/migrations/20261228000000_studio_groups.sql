-- Group organizers: the person who bought seats can see how their own group is doing.
-- Additive and safe to run more than once. Needs the two earlier Studio files.
--
--   * Only a LetsVibeAI owner can make someone an organizer, one access code at a time.
--   * An organizer sees counts and the apps members chose to publish. Never names, emails,
--     private projects, or anything made before a person joined or after their seat ended.

create table if not exists public.lv_studio_organizers (
  code text not null references public.lv_studio_codes (code) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (code, user_id)
);
create index if not exists lv_studio_organizers_user on public.lv_studio_organizers (user_id);
alter table public.lv_studio_organizers enable row level security;
revoke all on public.lv_studio_organizers from public, anon, authenticated;

-- Returns saved | no_account | not_found
create or replace function public.lv_admin_set_organizer(p_code text, p_email text, p_on boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare v_user uuid;
begin
  perform public.lv_admin_check();
  if not exists (select 1 from public.lv_studio_codes where code = p_code) then return 'not_found'; end if;
  -- Only a confirmed address counts, so nobody can claim someone else's.
  select id into v_user from auth.users
    where lower(email) = lower(btrim(coalesce(p_email, ''))) and email_confirmed_at is not null
    order by created_at limit 1;
  if v_user is null then return 'no_account'; end if;
  if p_on then
    insert into public.lv_studio_organizers (code, user_id) values (p_code, v_user) on conflict do nothing;
  else
    delete from public.lv_studio_organizers where code = p_code and user_id = v_user;
  end if;
  return 'saved';
end; $$;

create or replace function public.lv_admin_organizers() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.lv_admin_check();
  return coalesce((select jsonb_agg(jsonb_build_object('code', o.code, 'email', u.email) order by o.created_at)
    from public.lv_studio_organizers o join auth.users u on u.id = o.user_id), '[]'::jsonb);
end; $$;

-- The groups the signed-in person organizes. Work counts only while a member's seat was active.
create or replace function public.lv_studio_my_groups() returns jsonb
language sql stable security definer set search_path = '' as $$
  with mine as (
    select c.* from public.lv_studio_organizers o join public.lv_studio_codes c on c.code = o.code
    where o.user_id = (select auth.uid())
  ), work as (
    select m.code, p.user_id, p.title, p.slug, p.published_at,
           p.published_at is not null and p.removed_at is null as live
    from mine m
    join public.lv_studio_redemptions r on r.code = m.code
    join public.lv_studio_projects p on p.user_id = r.user_id
      and p.created_at >= r.created_at and p.created_at < r.created_at + make_interval(days => m.days)
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'code', m.code, 'label', m.label, 'seats', m.uses, 'days', m.days, 'daily_builds', m.daily_builds,
    'joined', (select count(*) from public.lv_studio_redemptions r where r.code = m.code),
    'started', (select count(distinct w.user_id) from work w where w.code = m.code),
    'shipped', (select count(distinct w.user_id) from work w where w.code = m.code and w.live),
    'made', (select count(*) from work w where w.code = m.code),
    'apps', coalesce((select jsonb_agg(jsonb_build_object('title', x.title, 'slug', x.slug, 'published_at', x.published_at) order by x.published_at desc)
       from (select * from work w where w.code = m.code and w.live order by w.published_at desc limit 200) x), '[]'::jsonb)
  ) order by m.created_at desc), '[]'::jsonb) from mine m;
$$;

revoke all on function public.lv_admin_set_organizer(text, text, boolean), public.lv_admin_organizers(),
  public.lv_studio_my_groups() from public, anon, authenticated;
grant execute on function public.lv_admin_set_organizer(text, text, boolean), public.lv_admin_organizers(),
  public.lv_studio_my_groups() to authenticated;
