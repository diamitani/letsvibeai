-- LetsVibeAI Studio: learner projects, versions, daily build limits, publishing
-- public builder pages, paid access codes and the owner dashboard.
-- Additive and safe to run more than once.
--
-- Security model
--   * RLS is on everywhere. Signed-in learners can read and delete only their rows.
--   * All writes go through the functions below, which use auth.uid(). A learner
--     cannot set someone else's id, a slug, a publish date or a takedown flag.
--   * The public reads published apps and builder pages only through
--     lv_public_project and lv_public_builder, which never return an email or user id.
--   * Build limits live here, not in the app, so they cannot be skipped.

-- ── Limits (one row, edit in the dashboard) ─────────────────────────────────
create table if not exists public.lv_studio_limits (
  id boolean primary key default true check (id),
  enabled boolean not null default true,        -- master off switch for paid builds
  free_builds integer not null default 3 check (free_builds >= 0),   -- per person, in total, to try Studio
  plan_daily integer not null default 50 check (plan_daily > 0),      -- per person, per day, on the monthly plan
  global_daily integer not null default 300 check (global_daily >= 0)
);
insert into public.lv_studio_limits (id) values (true) on conflict (id) do nothing;

create table if not exists public.lv_studio_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  builds integer not null default 0,
  refunds integer not null default 0,
  primary key (user_id, day)
);

create table if not exists public.lv_studio_days (
  day date primary key,
  builds integer not null default 0
);

-- ── Paid access ─────────────────────────────────────────────────────────────
-- Two ways to get daily builds:
--   * an access code, for cohorts, teams and event guests (lv_studio_access)
--   * the monthly card plan, kept in step with Stripe (lv_studio_billing)
create table if not exists public.lv_studio_access (
  user_id uuid primary key references auth.users (id) on delete cascade,
  daily_builds integer not null check (daily_builds > 0),
  label text not null default '',
  expires_at timestamptz not null
);
create table if not exists public.lv_studio_codes (
  code text primary key,
  label text not null check (char_length(label) between 1 and 80),
  daily_builds integer not null check (daily_builds between 1 and 500),
  days integer not null check (days between 1 and 366),
  uses integer not null check (uses between 1 and 5000),
  created_at timestamptz not null default now()
);
create table if not exists public.lv_studio_redemptions (
  code text not null references public.lv_studio_codes (code) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (code, user_id)
);

-- One row per person who has opened checkout. No card details are ever stored here.
create table if not exists public.lv_studio_billing (
  user_id uuid primary key references auth.users (id) on delete cascade,
  customer_id text not null unique,
  subscription_id text,
  status text not null default 'none',
  access_until timestamptz,                     -- builds work until this moment
  period_end timestamptz,                       -- the date shown to the member
  ending boolean not null default false,        -- cancelled, but paid up until period_end
  synced_at timestamptz not null default 'epoch'
);
-- The website proves it is the website with a long random key. Only its fingerprint is kept here.
create table if not exists public.lv_studio_private (
  id boolean primary key default true check (id),
  billing_key_sha256 text not null
);

-- People who can open the owner dashboard. Rows are added by hand in Supabase.
create table if not exists public.lv_admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

-- ── Builders (public portfolio identity) ────────────────────────────────────
create table if not exists public.lv_builders (
  user_id uuid primary key references auth.users (id) on delete cascade,
  handle text not null unique check (handle ~ '^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$'),
  display_name text not null check (char_length(display_name) between 1 and 60),
  headline text not null default '' check (char_length(headline) <= 120),
  bio text not null default '' check (char_length(bio) <= 600),
  link text not null default '' check (link = '' or (link ~* '^https://[^\s]+\.[^\s]+$' and char_length(link) <= 300)),
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ── Projects and versions ───────────────────────────────────────────────────
create table if not exists public.lv_studio_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  description text not null default '' check (char_length(description) <= 280),
  version integer not null default 1,
  slug text unique,
  published_version integer,
  published_html text check (octet_length(published_html) <= 1000000),
  published_at timestamptz,
  removed_at timestamptz,                       -- set by an organizer to take an app down
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists lv_studio_projects_owner on public.lv_studio_projects (user_id, updated_at desc);

create table if not exists public.lv_studio_versions (
  project_id uuid not null references public.lv_studio_projects (id) on delete cascade,
  n integer not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  prompt text not null check (char_length(prompt) <= 4000),
  summary text not null default '' check (char_length(summary) <= 600),
  html text not null check (octet_length(html) <= 1000000),
  created_at timestamptz not null default now(),
  primary key (project_id, n)
);

alter table public.lv_studio_limits enable row level security;
alter table public.lv_studio_usage enable row level security;
alter table public.lv_studio_days enable row level security;
alter table public.lv_studio_access enable row level security;
alter table public.lv_studio_codes enable row level security;
alter table public.lv_studio_redemptions enable row level security;
alter table public.lv_admins enable row level security;
alter table public.lv_studio_billing enable row level security;
alter table public.lv_studio_private enable row level security;
alter table public.lv_builders enable row level security;
alter table public.lv_studio_projects enable row level security;
alter table public.lv_studio_versions enable row level security;

revoke all on public.lv_studio_limits, public.lv_studio_usage, public.lv_studio_days,
  public.lv_studio_access, public.lv_studio_codes, public.lv_studio_redemptions, public.lv_admins,
  public.lv_studio_billing, public.lv_studio_private,
  public.lv_builders, public.lv_studio_projects, public.lv_studio_versions from anon, authenticated;
grant select on public.lv_builders, public.lv_studio_versions to authenticated;
grant select, delete on public.lv_studio_projects to authenticated;

drop policy if exists lv_builders_own on public.lv_builders;
create policy lv_builders_own on public.lv_builders for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists lv_studio_projects_read on public.lv_studio_projects;
create policy lv_studio_projects_read on public.lv_studio_projects for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists lv_studio_projects_delete on public.lv_studio_projects;
create policy lv_studio_projects_delete on public.lv_studio_projects for delete to authenticated using (user_id = (select auth.uid()));
drop policy if exists lv_studio_versions_read on public.lv_studio_versions;
create policy lv_studio_versions_read on public.lv_studio_versions for select to authenticated using (user_id = (select auth.uid()));

-- ── Build limits ────────────────────────────────────────────────────────────
-- The best paid access a person has right now, or no row. Internal.
create or replace function public.lv_studio_plan_of(p_user uuid)
returns table (label text, daily_builds integer, expires_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select x.label, x.daily_builds, x.expires_at from (
    select a.label, a.daily_builds, a.expires_at from public.lv_studio_access a where a.user_id = p_user
    union all
    select 'Studio monthly', l.plan_daily, b.access_until from public.lv_studio_billing b, public.lv_studio_limits l
      where b.user_id = p_user and l.id
  ) x where x.expires_at > now() order by x.daily_builds desc, x.expires_at desc limit 1;
$$;

-- How many builds a person may have counted against today. Internal.
-- Paid: a daily number. Free: a few in total, less what they used on earlier days.
create or replace function public.lv_studio_max_today(p_user uuid) returns integer
language sql stable security definer set search_path = '' as $$
  select coalesce((select p.daily_builds from public.lv_studio_plan_of(p_user) p),
    greatest(0, l.free_builds - coalesce((select sum(u.builds) from public.lv_studio_usage u
      where u.user_id = p_user and u.day < (now() at time zone 'utc')::date), 0))::integer)
  from public.lv_studio_limits l where l.id;
$$;

-- Take one build from the allowance.
-- Returns {ok, remaining} or {ok:false, reason: signed_out|off|free_used|user_limit|site_limit}
create or replace function public.lv_studio_spend() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_day date := (now() at time zone 'utc')::date;
  v_lim public.lv_studio_limits;
  v_paid boolean;
  v_max integer;
  v_used integer;
  v_all integer;
begin
  if v_user is null then return jsonb_build_object('ok', false, 'reason', 'signed_out'); end if;
  select * into v_lim from public.lv_studio_limits where id;
  if not coalesce(v_lim.enabled, false) then return jsonb_build_object('ok', false, 'reason', 'off'); end if;

  v_paid := exists (select 1 from public.lv_studio_plan_of(v_user));
  v_max := public.lv_studio_max_today(v_user);

  insert into public.lv_studio_usage (user_id, day) values (v_user, v_day) on conflict do nothing;
  insert into public.lv_studio_days (day) values (v_day) on conflict do nothing;

  -- Each update re-checks its limit under a row lock, so parallel requests cannot slip past.
  update public.lv_studio_usage set builds = builds + 1
    where user_id = v_user and day = v_day and builds < v_max
    returning builds into v_used;
  if v_used is null then
    return jsonb_build_object('ok', false, 'reason', case when v_paid then 'user_limit' else 'free_used' end, 'remaining', 0);
  end if;

  -- The site-wide cap protects the budget from free use. Paid access is never blocked by it.
  update public.lv_studio_days set builds = builds + 1
    where day = v_day and (v_paid or builds < v_lim.global_daily)
    returning builds into v_all;
  if v_all is null then
    update public.lv_studio_usage set builds = builds - 1 where user_id = v_user and day = v_day;
    return jsonb_build_object('ok', false, 'reason', 'site_limit', 'remaining', v_max - v_used + 1);
  end if;

  return jsonb_build_object('ok', true, 'remaining', v_max - v_used);
end; $$;

create or replace function public.lv_studio_remaining() returns integer
language sql stable security definer set search_path = '' as $$
  select case when auth.uid() is null or not l.enabled then 0
    else greatest(0, public.lv_studio_max_today(auth.uid()) - coalesce((select u.builds from public.lv_studio_usage u
      where u.user_id = auth.uid() and u.day = (now() at time zone 'utc')::date), 0)) end
  from public.lv_studio_limits l where l.id;
$$;

-- Give a failed build back to the learner. Capped (3 a day when paid, 3 in total when
-- free) so it cannot be used to dodge the limit, and it never lowers the site-wide
-- count, because the model call may already have cost money.
create or replace function public.lv_studio_refund() returns integer
language plpgsql security definer set search_path = '' as $$
declare v_day date := (now() at time zone 'utc')::date;
begin
  update public.lv_studio_usage set builds = builds - 1, refunds = refunds + 1
    where user_id = auth.uid() and day = v_day and builds > 0 and refunds < 3
      and (exists (select 1 from public.lv_studio_plan_of(auth.uid()))
        or (select coalesce(sum(o.refunds), 0) from public.lv_studio_usage o where o.user_id = auth.uid() and o.day < v_day) + refunds < 3);
  return public.lv_studio_remaining();
end; $$;

-- Returns saved | used | full | invalid | signed_out
create or replace function public.lv_studio_redeem(p_code text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_code public.lv_studio_codes;
begin
  if auth.uid() is null then return 'signed_out'; end if;
  select * into v_code from public.lv_studio_codes where code = upper(btrim(coalesce(p_code, ''))) for update;
  if v_code.code is null then return 'invalid'; end if;
  if exists (select 1 from public.lv_studio_redemptions where code = v_code.code and user_id = auth.uid()) then return 'used'; end if;
  if (select count(*) from public.lv_studio_redemptions where code = v_code.code) >= v_code.uses then return 'full'; end if;
  insert into public.lv_studio_redemptions (code, user_id) values (v_code.code, auth.uid());
  insert into public.lv_studio_access as a (user_id, daily_builds, label, expires_at)
    values (auth.uid(), v_code.daily_builds, v_code.label, now() + make_interval(days => v_code.days))
  on conflict (user_id) do update set label = excluded.label,
    daily_builds = case when a.expires_at > now() then greatest(a.daily_builds, excluded.daily_builds) else excluded.daily_builds end,
    expires_at = greatest(a.expires_at, excluded.expires_at);
  return 'saved';
end; $$;

create or replace function public.lv_studio_my_access() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('remaining', public.lv_studio_remaining(),
    'free_builds', (select free_builds from public.lv_studio_limits where id),
    'plan_daily', (select plan_daily from public.lv_studio_limits where id),
    'paid', (select jsonb_build_object('label', p.label, 'daily_builds', p.daily_builds, 'expires_at', p.expires_at)
             from public.lv_studio_plan_of(auth.uid()) p),
    'card', (select jsonb_build_object('status', b.status, 'active', coalesce(b.access_until > now(), false), 'period_end', b.period_end, 'ending', b.ending)
             from public.lv_studio_billing b where b.user_id = auth.uid() and b.subscription_id is not null),
    'admin', exists (select 1 from public.lv_admins where user_id = auth.uid()));
$$;

-- ── Monthly plan ────────────────────────────────────────────────────────────
-- Called only by the website's server, which must send the billing key.
create or replace function public.lv_billing_check(p_key text) returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.lv_studio_private
    where billing_key_sha256 = encode(sha256(convert_to(coalesce(p_key, ''), 'UTF8')), 'hex')) then raise exception 'not_allowed'; end if;
end; $$;

-- Remember which Stripe customer a member is. With no customer given, just look it up.
create or replace function public.lv_billing_link(p_key text, p_user uuid, p_customer text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  perform public.lv_billing_check(p_key);
  if p_customer is not null then
    insert into public.lv_studio_billing (user_id, customer_id) values (p_user, p_customer)
    on conflict (user_id) do update set customer_id = excluded.customer_id, subscription_id = null, status = 'none',
      access_until = null, period_end = null, ending = false, synced_at = 'epoch'
      where public.lv_studio_billing.customer_id <> excluded.customer_id;
  end if;
  return (select customer_id from public.lv_studio_billing where user_id = p_user);
end; $$;

-- Copy the current state from Stripe. Returns false for a customer that is not ours.
-- p_at is when Stripe was read, so an older answer never replaces a newer one.
create or replace function public.lv_billing_sync(p_key text, p_customer text, p_subscription text, p_status text,
  p_access_until timestamptz, p_period_end timestamptz, p_ending boolean, p_at timestamptz) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  perform public.lv_billing_check(p_key);
  update public.lv_studio_billing set subscription_id = p_subscription, status = p_status, access_until = p_access_until,
      period_end = p_period_end, ending = coalesce(p_ending, false), synced_at = p_at
    where customer_id = p_customer and synced_at <= p_at;
  return exists (select 1 from public.lv_studio_billing where customer_id = p_customer);
end; $$;

-- ── Saving ──────────────────────────────────────────────────────────────────
-- Create a project, or add a version to one you own. Keeps the newest 30 versions.
create or replace function public.lv_studio_save(
  p_project uuid, p_title text, p_prompt text, p_summary text, p_html text
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_id uuid := p_project;
  v_n integer;
  v_title text := left(btrim(coalesce(p_title, '')), 80);
begin
  if v_user is null then raise exception 'signed_out'; end if;
  if coalesce(p_html, '') = '' then raise exception 'empty'; end if;

  if v_id is null then
    if (select count(*) from public.lv_studio_projects where user_id = v_user) >= 50 then
      raise exception 'too_many_projects';
    end if;
    insert into public.lv_studio_projects (user_id, title)
      values (v_user, coalesce(nullif(v_title, ''), 'Untitled app'))
      returning id, version into v_id, v_n;
  else
    update public.lv_studio_projects set version = version + 1, updated_at = now()
      where id = v_id and user_id = v_user returning version into v_n;
    if v_n is null then raise exception 'not_found'; end if;
  end if;

  insert into public.lv_studio_versions (project_id, n, user_id, prompt, summary, html)
    values (v_id, v_n, v_user, left(coalesce(p_prompt, ''), 4000), left(coalesce(p_summary, ''), 600), p_html);
  delete from public.lv_studio_versions where project_id = v_id and n <= v_n - 30;

  return (select jsonb_build_object('id', p.id, 'title', p.title, 'version', p.version)
    from public.lv_studio_projects p where p.id = v_id);
end; $$;

create or replace function public.lv_studio_rename(p_project uuid, p_title text, p_description text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.lv_studio_projects
    set title = left(btrim(p_title), 80), description = left(btrim(coalesce(p_description, '')), 280), updated_at = now()
    where id = p_project and user_id = auth.uid() and btrim(coalesce(p_title, '')) <> '';
  return found;
end; $$;

-- ── Publishing ──────────────────────────────────────────────────────────────
-- Publish the newest version at a stable link, or take it offline.
-- The public copy is a snapshot: later edits stay private until published again.
create or replace function public.lv_studio_publish(p_project uuid, p_live boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_p public.lv_studio_projects;
  v_slug text;
begin
  select * into v_p from public.lv_studio_projects where id = p_project and user_id = auth.uid() for update;
  if v_p.id is null then raise exception 'not_found'; end if;
  if not p_live then
    update public.lv_studio_projects set published_at = null, published_html = null, published_version = null where id = v_p.id;
    return null;
  end if;
  if v_p.removed_at is not null then raise exception 'removed'; end if;

  v_slug := v_p.slug;
  if v_slug is null then
    v_slug := left(btrim(regexp_replace(lower(v_p.title), '[^a-z0-9]+', '-', 'g'), '-'), 40);
    v_slug := btrim(coalesce(nullif(v_slug, ''), 'app'), '-') || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8);
  end if;

  update public.lv_studio_projects set slug = v_slug, published_version = v_p.version, published_at = now(),
      published_html = (select html from public.lv_studio_versions where project_id = v_p.id and n = v_p.version)
    where id = v_p.id;
  return v_slug;
end; $$;

create or replace function public.lv_builder_save(
  p_handle text, p_name text, p_headline text, p_bio text, p_link text, p_public boolean
) returns text
language plpgsql security definer set search_path = '' as $$
declare v_handle text := lower(btrim(coalesce(p_handle, '')));
begin
  if auth.uid() is null then return 'signed_out'; end if;
  if v_handle !~ '^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$' then return 'bad_handle'; end if;
  if v_handle = any (array['admin','administrator','letsvibeai','letsvibe','official','support','help','staff','team','security','root','system','moderator']) then
    return 'taken';
  end if;
  if btrim(coalesce(p_name, '')) = '' then return 'bad_name'; end if;
  if btrim(coalesce(p_link, '')) <> '' and btrim(p_link) !~* '^https://[^\s]+\.[^\s]+$' then return 'bad_link'; end if;
  if exists (select 1 from public.lv_builders where handle = v_handle and user_id <> auth.uid()) then return 'taken'; end if;

  insert into public.lv_builders (user_id, handle, display_name, headline, bio, link, is_public)
    values (auth.uid(), v_handle, left(btrim(p_name), 60), left(btrim(coalesce(p_headline, '')), 120),
            left(btrim(coalesce(p_bio, '')), 600), left(btrim(coalesce(p_link, '')), 300), coalesce(p_public, false))
  on conflict (user_id) do update set handle = excluded.handle, display_name = excluded.display_name,
    headline = excluded.headline, bio = excluded.bio, link = excluded.link, is_public = excluded.is_public, updated_at = now();
  return 'saved';
exception when unique_violation then return 'taken';
end; $$;

-- ── Public reads ────────────────────────────────────────────────────────────
create or replace function public.lv_public_project(p_slug text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('title', p.title, 'description', p.description, 'html', p.published_html,
      'published_at', p.published_at,
      'builder', (select jsonb_build_object('handle', b.handle, 'name', b.display_name)
                  from public.lv_builders b where b.user_id = p.user_id and b.is_public))
  from public.lv_studio_projects p
  where p.slug = p_slug and p.published_at is not null and p.removed_at is null;
$$;

create or replace function public.lv_public_builder(p_handle text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('handle', b.handle, 'name', b.display_name, 'headline', b.headline, 'bio', b.bio, 'link', b.link,
      'projects', coalesce((select jsonb_agg(jsonb_build_object('slug', p.slug, 'title', p.title,
          'description', p.description, 'published_at', p.published_at) order by p.published_at desc)
        from public.lv_studio_projects p
        where p.user_id = b.user_id and p.published_at is not null and p.removed_at is null), '[]'::jsonb))
  from public.lv_builders b where b.handle = lower(p_handle) and b.is_public;
$$;

-- ── Owner dashboard ─────────────────────────────────────────────────────────
create or replace function public.lv_admin_check() returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.lv_admins where user_id = auth.uid()) then raise exception 'not_allowed'; end if;
end; $$;

create or replace function public.lv_admin_overview() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_day date := (now() at time zone 'utc')::date;
begin
  perform public.lv_admin_check();
  return jsonb_build_object(
    'limits', (select jsonb_build_object('enabled', enabled, 'free_builds', free_builds, 'plan_daily', plan_daily, 'global_daily', global_daily) from public.lv_studio_limits where id),
    'learners', (select count(distinct user_id) from public.lv_studio_projects),
    'active_7d', (select count(distinct user_id) from public.lv_studio_usage where day > v_day - 7 and builds > 0),
    'projects', (select count(*) from public.lv_studio_projects),
    'published', (select count(*) from public.lv_studio_projects where published_at is not null and removed_at is null),
    'portfolios', (select count(*) from public.lv_builders where is_public),
    'subscribers', (select count(*) from public.lv_studio_billing where access_until > now()),
    'code_members', (select count(*) from public.lv_studio_access where expires_at > now()),
    'days', (select jsonb_agg(jsonb_build_object('day', d::date, 'builds', coalesce(s.builds, 0)) order by d)
             from generate_series(v_day - 13, v_day, interval '1 day') d left join public.lv_studio_days s on s.day = d::date),
    'apps', coalesce((select jsonb_agg(to_jsonb(x)) from (select slug, title, published_at, removed_at is not null as removed
             from public.lv_studio_projects where slug is not null and (published_at is not null or removed_at is not null)
             order by published_at desc nulls last limit 50) x), '[]'::jsonb),
    'codes', coalesce((select jsonb_agg(to_jsonb(x)) from (select c.code, c.label, c.daily_builds, c.days, c.uses, c.created_at,
             (select count(*) from public.lv_studio_redemptions r where r.code = c.code) as used,
             (select count(distinct p.user_id) from public.lv_studio_redemptions r join public.lv_studio_projects p on p.user_id = r.user_id where r.code = c.code) as started,
             (select count(distinct p.user_id) from public.lv_studio_redemptions r join public.lv_studio_projects p on p.user_id = r.user_id
               and p.published_at is not null and p.removed_at is null where r.code = c.code) as shipped
             from public.lv_studio_codes c order by c.created_at desc limit 100) x), '[]'::jsonb));
end; $$;

create or replace function public.lv_admin_set_limits(p_enabled boolean, p_free integer, p_plan integer, p_global integer) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.lv_admin_check();
  update public.lv_studio_limits set enabled = p_enabled, free_builds = p_free, plan_daily = p_plan, global_daily = p_global where id;
end; $$;

create or replace function public.lv_admin_takedown(p_slug text, p_removed boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  perform public.lv_admin_check();
  update public.lv_studio_projects set removed_at = case when p_removed then now() end where slug = p_slug;
  return found;
end; $$;

create or replace function public.lv_admin_create_code(p_label text, p_daily integer, p_days integer, p_uses integer) returns text
language plpgsql security definer set search_path = '' as $$
declare v_code text := 'VIBE-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 5) || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 5));
begin
  perform public.lv_admin_check();
  insert into public.lv_studio_codes (code, label, daily_builds, days, uses) values (v_code, btrim(p_label), p_daily, p_days, p_uses);
  return v_code;
end; $$;

-- ── Who may call what ───────────────────────────────────────────────────────
-- Close everything first, then open only what each role needs.
do $$
declare f regprocedure;
begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and (p.proname like 'lv\_studio\_%' or p.proname like 'lv\_admin\_%' or p.proname like 'lv\_billing\_%'
      or p.proname in ('lv_builder_save', 'lv_public_project', 'lv_public_builder'))
  loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    if f::text !~ 'lv_admin_check|lv_public_|lv_billing_|lv_studio_plan_of|lv_studio_max_today' then execute format('grant execute on function %s to authenticated', f); end if;
  end loop;
end $$;
grant execute on function public.lv_public_project(text), public.lv_public_builder(text) to anon, authenticated;
grant execute on function public.lv_billing_link(text, uuid, text),
  public.lv_billing_sync(text, text, text, text, timestamptz, timestamptz, boolean, timestamptz) to anon;
