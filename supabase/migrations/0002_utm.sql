-- 0002_utm.sql
-- Lead attribution: store UTM parameters and referrer with each contact submission,
-- so the dashboard can show which campaign a lead came from.
--
-- Same access model as 0001: only the service role writes, through contact_submit().
-- Idempotent: running it again leaves the same end state.

-- ---------------------------------------------------------------------------
-- Attribution columns (all optional, length-capped).
-- ---------------------------------------------------------------------------
alter table public.contact_submissions
  add column if not exists utm_source   text check (utm_source   is null or char_length(utm_source)   <= 200),
  add column if not exists utm_medium   text check (utm_medium   is null or char_length(utm_medium)   <= 200),
  add column if not exists utm_campaign text check (utm_campaign is null or char_length(utm_campaign) <= 200),
  add column if not exists utm_term     text check (utm_term     is null or char_length(utm_term)     <= 200),
  add column if not exists utm_content  text check (utm_content  is null or char_length(utm_content)  <= 200),
  add column if not exists referrer     text check (referrer     is null or char_length(referrer)     <= 500);

-- ---------------------------------------------------------------------------
-- Replace contact_submit() with one that also records attribution.
-- The old 10-argument signature is dropped first so there's no overload ambiguity.
-- ---------------------------------------------------------------------------
drop function if exists public.contact_submit(text, text, text, text, text, text, text, integer, integer, integer);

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
  p_window_seconds  integer default 3600,
  p_utm_source      text default null,
  p_utm_medium      text default null,
  p_utm_campaign    text default null,
  p_utm_term        text default null,
  p_utm_content     text default null,
  p_referrer        text default null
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

  perform pg_advisory_xact_lock(hashtextextended('public.contact_submit', 0));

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
  insert into public.contact_submissions
    (name, email, company, service, details,
     utm_source, utm_medium, utm_campaign, utm_term, utm_content, referrer)
  values
    (p_name, p_email, p_company, p_service, p_details,
     left(p_utm_source, 200), left(p_utm_medium, 200), left(p_utm_campaign, 200),
     left(p_utm_term, 200), left(p_utm_content, 200), left(p_referrer, 500));

  return 'ok';
end;
$$;

revoke all on function public.contact_submit(
  text, text, text, text, text, text, text, integer, integer, integer,
  text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.contact_submit(
  text, text, text, text, text, text, text, integer, integer, integer,
  text, text, text, text, text, text) to service_role;
