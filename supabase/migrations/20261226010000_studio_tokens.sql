-- LetsVibeAI Studio: a paid plan buys a monthly allowance of AI tokens.
-- Additive and safe to run more than once. Needs 20261226000000_studio.sql first.
--
-- A member's tokens refill when their card plan renews (or each calendar month for
-- access-code members). The daily build limit stays as a guard against runaway use.

alter table public.lv_studio_limits add column if not exists plan_tokens integer not null default 3000000 check (plan_tokens > 0);
alter table public.lv_studio_days add column if not exists tokens bigint not null default 0;

-- One row per person per allowance period, keyed by the day the period ends.
create table if not exists public.lv_studio_tokens (
  user_id uuid not null references auth.users (id) on delete cascade,
  period_ends date not null,
  used bigint not null default 0,
  primary key (user_id, period_ends)
);
alter table public.lv_studio_tokens enable row level security;
revoke all on public.lv_studio_tokens from anon, authenticated;

-- When the person's current allowance ends. Internal.
create or replace function public.lv_studio_period_end(p_user uuid) returns date
language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select (b.period_end at time zone 'utc')::date from public.lv_studio_billing b
      where b.user_id = p_user and b.access_until > now() and b.period_end > now()),
    (date_trunc('month', now() at time zone 'utc') + interval '1 month')::date);
$$;

-- The allowance for a paying member, or null for everyone else. Internal.
create or replace function public.lv_studio_tokens_of(p_user uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when exists (select 1 from public.lv_studio_plan_of(p_user)) then
    (select jsonb_build_object('limit', l.plan_tokens, 'used', u.used,
        'left', greatest(0, l.plan_tokens - u.used), 'resets', public.lv_studio_period_end(p_user))
      from public.lv_studio_limits l,
        (select coalesce(sum(t.used), 0)::bigint as used from public.lv_studio_tokens t
          where t.user_id = p_user and t.period_ends = public.lv_studio_period_end(p_user)) u
      where l.id)
  end;
$$;

-- Record what a model call used. It can only add to your own count, so calling it
-- yourself can only shrink your own allowance. One call is capped at 1,000,000.
create or replace function public.lv_studio_use_tokens(p_tokens integer) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_n integer := least(greatest(coalesce(p_tokens, 0), 0), 1000000);
begin
  if v_user is null or v_n = 0 then return; end if;
  insert into public.lv_studio_tokens as t (user_id, period_ends, used)
    values (v_user, public.lv_studio_period_end(v_user), v_n)
    on conflict (user_id, period_ends) do update set used = t.used + excluded.used;
  insert into public.lv_studio_days as d (day, tokens) values ((now() at time zone 'utc')::date, v_n)
    on conflict (day) do update set tokens = d.tokens + excluded.tokens;
end; $$;

-- ── Changed from the first migration: check, show and total tokens ──────────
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
  v_tokens jsonb;
begin
  if v_user is null then return jsonb_build_object('ok', false, 'reason', 'signed_out'); end if;
  select * into v_lim from public.lv_studio_limits where id;
  if not coalesce(v_lim.enabled, false) then return jsonb_build_object('ok', false, 'reason', 'off'); end if;

  v_paid := exists (select 1 from public.lv_studio_plan_of(v_user));
  v_max := public.lv_studio_max_today(v_user);
  v_tokens := public.lv_studio_tokens_of(v_user);
  if v_paid and (v_tokens->>'left')::bigint <= 0 then
    return jsonb_build_object('ok', false, 'reason', 'tokens_used', 'remaining', public.lv_studio_remaining());
  end if;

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

  return jsonb_build_object('ok', true, 'remaining', v_max - v_used, 'paid', v_paid);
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
    'tokens', public.lv_studio_tokens_of(auth.uid()),
    'plan_tokens', (select plan_tokens from public.lv_studio_limits where id),
    'admin', exists (select 1 from public.lv_admins where user_id = auth.uid()));
$$;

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
    'tokens_30d', (select coalesce(sum(tokens), 0) from public.lv_studio_days where day > v_day - 30),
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

-- ── Who may call what ───────────────────────────────────────────────────────
revoke all on function public.lv_studio_period_end(uuid), public.lv_studio_tokens_of(uuid),
  public.lv_studio_use_tokens(integer) from public, anon, authenticated;
grant execute on function public.lv_studio_use_tokens(integer) to authenticated;
