-- 0001_contact.sql
-- Contact form storage, single-use form tokens, rate limiting and retention for the
-- ALFALAQ CONSULT website.
--
-- Only the server (service_role key) touches these objects. RLS is on for every table and
-- there are deliberately NO policies, so the public anon/authenticated keys get nothing.
-- The file is idempotent: running it again leaves the same end state.

-- ---------------------------------------------------------------------------
-- Submissions
-- ---------------------------------------------------------------------------
create table if not exists public.contact_submissions (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  name        text not null check (char_length(name) between 1 and 100),
  email       text not null check (char_length(email) between 3 and 254 and position('@' in email) > 1),
  company     text check (company is null or char_length(company) between 1 and 120),
  service     text not null check (service in (
                'Cybersecurity', 'AI development', 'AI automation',
                'Web development', 'More than one', 'Not sure yet')),
  details     text not null check (char_length(details) between 10 and 4000)
);

comment on table public.contact_submissions is
  'Website contact form messages. Written only through contact_submit(). Deleted after 12 months by pg_cron.';

create index if not exists contact_submissions_created_at_idx
  on public.contact_submissions (created_at);

alter table public.contact_submissions enable row level security;
revoke all on table public.contact_submissions from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Rate limiting: one row per accepted submission.
-- ip_hash is HMAC-SHA256(IP_HASH_SALT, client IP or IPv6 /64) in hex. Raw IPs are never stored.
-- ---------------------------------------------------------------------------
create table if not exists public.contact_rate_limits (
  id          bigint generated always as identity primary key,
  ip_hash     text not null check (ip_hash ~ '^[0-9a-f]{64}$'),
  created_at  timestamptz not null default now()
);

comment on table public.contact_rate_limits is
  'Per-IP-hash log of accepted submissions, for rate limiting. Rows are deleted after 24 hours.';

-- Per-hash lookups inside the window.
create index if not exists contact_rate_limits_ip_hash_created_at_idx
  on public.contact_rate_limits (ip_hash, created_at desc);
-- Global count inside the window, and the purge.
create index if not exists contact_rate_limits_created_at_idx
  on public.contact_rate_limits (created_at);

alter table public.contact_rate_limits enable row level security;
revoke all on table public.contact_rate_limits from public, anon, authenticated;
revoke all on sequence public.contact_rate_limits_id_seq from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Single-use form tokens: sha256 of each accepted token's random nonce.
-- Tokens expire after 2 hours, so rows older than 3 hours are deleted.
-- ---------------------------------------------------------------------------
create table if not exists public.contact_form_tokens_used (
  token_hash  text primary key check (token_hash ~ '^[0-9a-f]{64}$'),
  used_at     timestamptz not null default now()
);

comment on table public.contact_form_tokens_used is
  'Hashes of contact form token nonces that were already used. Rows are deleted after 3 hours.';

create index if not exists contact_form_tokens_used_used_at_idx
  on public.contact_form_tokens_used (used_at);

alter table public.contact_form_tokens_used enable row level security;
revoke all on table public.contact_form_tokens_used from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- contact_submit(): the only write path, called by the API with the service role.
-- In one transaction it:
--   1. deletes a bounded batch of expired rate-limit and token rows
--   2. refuses a token nonce that was already used           -> 'token_used'
--   3. applies the per-IP limit inside the window             -> 'rate_limited'
--   4. applies the global limit across all IPs                -> 'busy'
--   5. records the token, the rate-limit hit and the message  -> 'ok'
-- A failed insert (constraint violation) rolls back all of it, so it never burns a slot.
-- ---------------------------------------------------------------------------
drop function if exists public.contact_rate_limit_hit(text, integer, integer);

create or replace function public.contact_submit(
  p_ip_hash         text,
  p_token_hash      text,
  p_name            text,
  p_email           text,
  p_company         text,
  p_service         text,
  p_details         text,
  p_ip_limit        integer default 5,
  p_global_limit    integer default 30,
  p_window_seconds  integer default 3600
) returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  window_start timestamptz;
begin
  if p_ip_hash is null or p_ip_hash !~ '^[0-9a-f]{64}$'
     or p_token_hash is null or p_token_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'invalid hash' using errcode = '22023';
  end if;
  if p_ip_limit < 1 or p_global_limit < 1 or p_window_seconds not between 1 and 86400 then
    raise exception 'invalid limits' using errcode = '22023';
  end if;
  window_start := now() - make_interval(secs => p_window_seconds);

  -- One lock for every submission. Volume is tiny, and it makes both caps and the
  -- single-use check exact under concurrency.
  perform pg_advisory_xact_lock(hashtextextended('public.contact_submit', 0));

  -- Bounded housekeeping, so the privacy promises hold even if pg_cron stops.
  delete from public.contact_rate_limits
  where id in (
    select id from public.contact_rate_limits
    where created_at < now() - interval '24 hours'
    order by created_at
    limit 500
  );
  delete from public.contact_form_tokens_used
  where token_hash in (
    select token_hash from public.contact_form_tokens_used
    where used_at < now() - interval '3 hours'
    order by used_at
    limit 500
  );

  if exists (select 1 from public.contact_form_tokens_used where token_hash = p_token_hash) then
    return 'token_used';
  end if;

  if (select count(*) from public.contact_rate_limits
      where ip_hash = p_ip_hash and created_at > window_start) >= p_ip_limit then
    return 'rate_limited';
  end if;

  if (select count(*) from public.contact_rate_limits
      where created_at > window_start) >= p_global_limit then
    return 'busy';
  end if;

  insert into public.contact_form_tokens_used (token_hash) values (p_token_hash);
  insert into public.contact_rate_limits (ip_hash) values (p_ip_hash);
  insert into public.contact_submissions (name, email, company, service, details)
  values (p_name, p_email, p_company, p_service, p_details);

  return 'ok';
end;
$$;

revoke all on function public.contact_submit(text, text, text, text, text, text, text, integer, integer, integer)
  from public, anon, authenticated;
grant execute on function public.contact_submit(text, text, text, text, text, text, text, integer, integer, integer)
  to service_role;

-- ---------------------------------------------------------------------------
-- Retention
-- ---------------------------------------------------------------------------
-- Full purge of short-lived rows (no batch limit). Run hourly by pg_cron.
create or replace function public.contact_purge_expired()
returns void
language sql
security invoker
set search_path = ''
as $$
  delete from public.contact_rate_limits where created_at < now() - interval '24 hours';
  delete from public.contact_form_tokens_used where used_at < now() - interval '3 hours';
$$;

revoke all on function public.contact_purge_expired() from public, anon, authenticated;

-- Supabase installs pg_cron into pg_catalog; the jobs run as the role that runs this migration.
create extension if not exists pg_cron with schema pg_catalog;

-- Replace any earlier copies of these jobs, then schedule them.
do $do$
begin
  perform cron.unschedule(jobid)
  from cron.job
  where jobname in ('alfalaq_purge_contact_rate_data', 'alfalaq_purge_contact_submissions');
end
$do$;

-- Hourly, at :17: rate-limit rows older than 24 hours, token rows older than 3 hours.
select cron.schedule(
  'alfalaq_purge_contact_rate_data',
  '17 * * * *',
  $$select public.contact_purge_expired()$$
);

-- Daily, at 04:23 UTC: messages older than 12 months (the privacy page promise).
select cron.schedule(
  'alfalaq_purge_contact_submissions',
  '23 4 * * *',
  $$delete from public.contact_submissions where created_at < now() - interval '12 months'$$
);

-- To check the jobs exist and are running:
--   select jobname, schedule, active from cron.job where jobname like 'alfalaq_%';
--   select jobid, status, start_time from cron.job_run_details order by start_time desc limit 10;
