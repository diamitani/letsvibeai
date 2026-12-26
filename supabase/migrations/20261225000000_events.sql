-- LetsVibeAI community events: registration (with waitlist) and project submissions.
-- Additive and idempotent: safe to run more than once. Touches no existing table.
--
-- Security model (same idea as submit_enterprise_lead):
--   * Row Level Security is ON and there are NO policies, so the public anon key
--     cannot read or write these tables directly.
--   * The website calls two SECURITY DEFINER functions that can only INSERT.
--   * Organizers read registrations and submissions from the Supabase dashboard
--     (see docs/events/vibe-a-thon-playbook.md for the queries).

create table if not exists public.lv_events (
  slug text primary key,
  capacity integer not null check (capacity > 0),
  created_at timestamptz not null default now()
);

create table if not exists public.lv_event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_slug text not null references public.lv_events (slug),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 200),
  experience text check (char_length(experience) <= 60),
  goal text check (char_length(goal) <= 1000),
  access_needs text check (char_length(access_needs) <= 1000),
  photo_ok boolean not null default false,
  sponsor_ok boolean not null default false,
  status text not null default 'registered' check (status in ('registered', 'waitlisted', 'cancelled', 'attended')),
  created_at timestamptz not null default now()
);

create unique index if not exists lv_event_registrations_unique_email
  on public.lv_event_registrations (event_slug, lower(email));

create table if not exists public.lv_event_submissions (
  id uuid primary key default gen_random_uuid(),
  event_slug text not null references public.lv_events (slug),
  email text not null check (char_length(email) between 3 and 200),
  track text not null default 'open' check (char_length(track) <= 40),
  title text not null check (char_length(title) between 1 and 140),
  live_url text not null check (live_url ~* '^https://[^\s]+\.[^\s]+$' and char_length(live_url) <= 500),
  repo_url text check (repo_url is null or (repo_url ~* '^https://[^\s]+\.[^\s]+$' and char_length(repo_url) <= 500)),
  story text not null check (char_length(story) between 1 and 1200),
  prompts text check (char_length(prompts) <= 3000),
  feature_ok boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists lv_event_submissions_unique_email
  on public.lv_event_submissions (event_slug, lower(email));

alter table public.lv_events enable row level security;
alter table public.lv_event_registrations enable row level security;
alter table public.lv_event_submissions enable row level security;

-- Event #1. Capacity is enforced here, not in the browser.
insert into public.lv_events (slug, capacity) values ('vibe-a-thon-1', 40)
  on conflict (slug) do nothing;

-- Register (or waitlist) one person. Returns: registered | waitlisted | already | closed
create or replace function public.submit_event_registration(
  p_event text,
  p_name text,
  p_email text,
  p_experience text,
  p_goal text,
  p_access text,
  p_photo boolean,
  p_sponsor boolean
) returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_cap integer;
  v_taken integer;
  v_status text;
  v_email text := lower(btrim(coalesce(p_email, '')));
begin
  if v_email !~ '^[^\s@]+@[^\s@]+\.[^\s@]+$' or btrim(coalesce(p_name, '')) = '' then
    return 'closed';
  end if;

  select capacity into v_cap from public.lv_events where slug = p_event;
  if v_cap is null then
    return 'closed';
  end if;

  -- One registration at a time per event, so the capacity count cannot be raced.
  perform pg_advisory_xact_lock(hashtext('lv_event:' || p_event));

  if exists (
    select 1 from public.lv_event_registrations
    where event_slug = p_event and lower(email) = v_email and status <> 'cancelled'
  ) then
    return 'already';
  end if;

  select count(*) into v_taken from public.lv_event_registrations
  where event_slug = p_event and status in ('registered', 'attended');

  v_status := case when v_taken < v_cap then 'registered' else 'waitlisted' end;

  insert into public.lv_event_registrations
    (event_slug, name, email, experience, goal, access_needs, photo_ok, sponsor_ok, status)
  values
    (p_event, left(btrim(p_name), 120), v_email, left(p_experience, 60), left(p_goal, 1000),
     left(p_access, 1000), coalesce(p_photo, false), coalesce(p_sponsor, false), v_status)
  on conflict (event_slug, lower(email)) do update
    set name = excluded.name, experience = excluded.experience, goal = excluded.goal,
        access_needs = excluded.access_needs, photo_ok = excluded.photo_ok,
        sponsor_ok = excluded.sponsor_ok, status = excluded.status, created_at = now();

  return v_status;
end;
$$;

-- Save (or update) a project. Only people who registered can submit.
-- Returns: submitted | not_registered | closed
create or replace function public.submit_event_project(
  p_event text,
  p_email text,
  p_track text,
  p_title text,
  p_live_url text,
  p_repo_url text,
  p_story text,
  p_prompts text,
  p_feature_ok boolean
) returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text := lower(btrim(coalesce(p_email, '')));
begin
  if not exists (select 1 from public.lv_events where slug = p_event) then
    return 'closed';
  end if;

  if not exists (
    select 1 from public.lv_event_registrations
    where event_slug = p_event and lower(email) = v_email and status in ('registered', 'attended')
  ) then
    return 'not_registered';
  end if;

  insert into public.lv_event_submissions
    (event_slug, email, track, title, live_url, repo_url, story, prompts, feature_ok)
  values
    (p_event, v_email, left(coalesce(nullif(btrim(p_track), ''), 'open'), 40), left(btrim(p_title), 140),
     btrim(p_live_url), nullif(btrim(coalesce(p_repo_url, '')), ''), left(btrim(p_story), 1200),
     left(p_prompts, 3000), coalesce(p_feature_ok, false))
  on conflict (event_slug, lower(email)) do update
    set track = excluded.track, title = excluded.title, live_url = excluded.live_url,
        repo_url = excluded.repo_url, story = excluded.story, prompts = excluded.prompts,
        feature_ok = excluded.feature_ok, updated_at = now();

  return 'submitted';
end;
$$;

revoke all on function public.submit_event_registration(text, text, text, text, text, text, boolean, boolean) from public;
revoke all on function public.submit_event_project(text, text, text, text, text, text, text, text, boolean) from public;
grant execute on function public.submit_event_registration(text, text, text, text, text, text, boolean, boolean) to anon, authenticated;
grant execute on function public.submit_event_project(text, text, text, text, text, text, text, text, boolean) to anon, authenticated;
