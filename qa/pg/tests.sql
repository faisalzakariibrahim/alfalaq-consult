-- Assertions against 0001_contact.sql. Any failed assert aborts psql (ON_ERROR_STOP).
\set ON_ERROR_STOP 1
\set QUIET 1
\pset tuples_only on

-- Helpers
create or replace function pg_temp.h(t text) returns text language sql as $$ select encode(sha256(convert_to(t,'UTF8')),'hex') $$;
create or replace function pg_temp.sub(ip text, tok text, details text default 'Testing the contact form.')
returns text language sql as $$
  select public.contact_submit(pg_temp.h(ip), pg_temp.h(tok), 'Test Person', 'test@example.com', null, 'AI automation', details, 5, 30, 3600)
$$;
grant execute on all functions in schema pg_temp to service_role;

\echo '-- structure'
do $$
begin
  assert (select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace
          where n.nspname='public' and c.relname in ('contact_submissions','contact_rate_limits','contact_form_tokens_used') and c.relrowsecurity) = 3,
         'RLS must be enabled on all 3 tables';
  assert (select count(*) from pg_policies where schemaname='public') = 0, 'no policies expected';
  assert (select count(*) from cron.job where jobname like 'alfalaq_%') = 2, 'exactly 2 cron jobs after applying twice';
  assert (select schedule from cron.job where jobname='alfalaq_purge_contact_rate_data') = '17 * * * *', 'hourly purge schedule';
  assert (select schedule from cron.job where jobname='alfalaq_purge_contact_submissions') = '23 4 * * *', 'daily purge schedule';
  assert not exists (select 1 from pg_proc where proname='contact_rate_limit_hit'), 'old function dropped';
end $$;
\echo 'PASS structure: RLS on 3 tables, 0 policies, 2 cron jobs, old function gone'

\echo '-- grants'
do $$
declare r text;
begin
  foreach r in array array['anon','authenticated'] loop
    assert not has_table_privilege(r, 'public.contact_submissions', 'select,insert,update,delete'), r||' table priv submissions';
    assert not has_table_privilege(r, 'public.contact_rate_limits', 'select,insert,update,delete'), r||' table priv rate limits';
    assert not has_table_privilege(r, 'public.contact_form_tokens_used', 'select,insert,update,delete'), r||' table priv tokens';
    assert not has_sequence_privilege(r, 'public.contact_rate_limits_id_seq', 'usage,select,update'), r||' sequence priv';
    assert not has_function_privilege(r, 'public.contact_submit(text,text,text,text,text,text,text,integer,integer,integer)', 'execute'), r||' execute submit';
    assert not has_function_privilege(r, 'public.contact_purge_expired()', 'execute'), r||' execute purge';
  end loop;
  assert has_function_privilege('service_role', 'public.contact_submit(text,text,text,text,text,text,text,integer,integer,integer)', 'execute'), 'service_role execute';
end $$;
set role anon;
do $$ begin
  begin perform public.contact_submit(repeat('a',64), repeat('b',64), 'x','x@y.z',null,'AI automation','0123456789',5,30,3600);
        raise exception 'anon could execute';
  exception when insufficient_privilege then null; end;
  begin perform count(*) from public.contact_submissions; raise exception 'anon could select';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
\echo 'PASS grants: anon/authenticated have no table, sequence or function access; service_role can execute'

set role service_role;
\echo '-- single-use token'
do $$ begin
  assert pg_temp.sub('10.0.0.1','tok-A') = 'ok', 'first use ok';
  assert pg_temp.sub('10.0.0.1','tok-A') = 'token_used', 'second use refused';
  assert pg_temp.sub('10.0.0.99','tok-A') = 'token_used', 'reuse from another IP refused';
  assert (select count(*) from public.contact_submissions) = 1, 'one row stored';
end $$;
\echo 'PASS single-use token: reuse refused from same and other IP, one row stored'

\echo '-- failed insert rolls back'
do $$ begin
  begin perform pg_temp.sub('10.0.0.2','tok-short','too short'); raise exception 'short details accepted';
  exception when check_violation then null; end;
  assert not exists (select 1 from public.contact_form_tokens_used where token_hash=pg_temp.h('tok-short')), 'token not consumed by a failed insert';
  assert not exists (select 1 from public.contact_rate_limits where ip_hash=pg_temp.h('10.0.0.2')), 'no rate-limit slot used by a failed insert';
  assert pg_temp.sub('10.0.0.2','tok-short') = 'ok', 'same token works after the failed attempt';
end $$;
\echo 'PASS rollback: a constraint failure consumes neither the token nor a rate-limit slot'

\echo '-- per-IP limit'
do $$ declare i int; begin
  for i in 1..4 loop assert pg_temp.sub('10.0.0.3','ip3-'||i) = 'ok', 'ok '||i; end loop;
  assert pg_temp.sub('10.0.0.3','ip3-5') = 'ok', '5th ok';
  assert pg_temp.sub('10.0.0.3','ip3-6') = 'rate_limited', '6th rate limited';
  assert not exists (select 1 from public.contact_form_tokens_used where token_hash=pg_temp.h('ip3-6')), 'rate-limited token not consumed';
end $$;
\echo 'PASS per-IP limit: 5 accepted, 6th rate_limited, token not consumed'

\echo '-- global cap'
do $$ declare i int; n int; begin
  n := (select count(*) from public.contact_rate_limits where created_at > now() - interval '1 hour');
  for i in (n+1)..30 loop assert pg_temp.sub('172.16.0.'||i,'g-'||i) = 'ok', 'global ok '||i; end loop;
  assert pg_temp.sub('172.16.1.1','g-31') = 'busy', '31st in the hour is busy';
  assert (select count(*) from public.contact_rate_limits where created_at > now() - interval '1 hour') = 30, 'exactly 30 accepted';
end $$;
\echo 'PASS global cap: 30 accepted in the hour across IPs, 31st busy'

\echo '-- window slides'
update public.contact_rate_limits set created_at = now() - interval '61 minutes';
do $$ begin assert pg_temp.sub('10.0.0.3','after-window') = 'ok', 'accepted again once the hour has passed'; end $$;
\echo 'PASS window: entries older than an hour stop counting'

\echo '-- in-function bounded purge'
reset role;
insert into public.contact_rate_limits (ip_hash, created_at) select pg_temp.h('old'||g), now() - interval '30 days' from generate_series(1,600) g;
insert into public.contact_form_tokens_used (token_hash, used_at) select pg_temp.h('oldtok'||g), now() - interval '4 hours' from generate_series(1,600) g;
set role service_role;
do $$ begin
  assert pg_temp.sub('10.0.0.4','purge-1') = 'ok', 'submit during purge';
  assert (select count(*) from public.contact_rate_limits where created_at < now() - interval '24 hours') = 100, 'one call deletes a batch of 500 old rate-limit rows';
  assert (select count(*) from public.contact_form_tokens_used where used_at < now() - interval '3 hours') = 100, 'one call deletes a batch of 500 old token rows';
  assert pg_temp.sub('10.0.0.4','purge-2') = 'ok', 'second submit';
  assert not exists (select 1 from public.contact_rate_limits where created_at < now() - interval '24 hours'), 'old rate-limit rows gone after second call';
  assert not exists (select 1 from public.contact_form_tokens_used where used_at < now() - interval '3 hours'), 'old token rows gone after second call';
end $$;
\echo 'PASS bounded purge: 500 per call, old rate-limit (>24h) and token (>3h) rows removed globally'
reset role;

\echo '-- cron job commands'
insert into public.contact_rate_limits (ip_hash, created_at) values (pg_temp.h('stale'), now() - interval '25 hours'), (pg_temp.h('fresh'), now() - interval '23 hours');
insert into public.contact_form_tokens_used (token_hash, used_at) values (pg_temp.h('stale-t'), now() - interval '4 hours'), (pg_temp.h('fresh-t'), now() - interval '2 hours');
insert into public.contact_submissions (created_at, name, email, service, details) values
  (now() - interval '13 months', 'Old', 'old@example.com', 'Cybersecurity', 'An old enquiry here.'),
  (now() - interval '11 months', 'Recent', 'recent@example.com', 'Cybersecurity', 'A recent enquiry here.');
select command as hourly from cron.job where jobname='alfalaq_purge_contact_rate_data' \gset
select command as daily from cron.job where jobname='alfalaq_purge_contact_submissions' \gset
:hourly;
:daily;
do $$ begin
  assert not exists (select 1 from public.contact_rate_limits where ip_hash=pg_temp.h('stale')), 'hourly job removes 25h-old rate row';
  assert exists (select 1 from public.contact_rate_limits where ip_hash=pg_temp.h('fresh')), 'hourly job keeps 23h-old rate row';
  assert not exists (select 1 from public.contact_form_tokens_used where token_hash=pg_temp.h('stale-t')), 'hourly job removes 4h-old token';
  assert exists (select 1 from public.contact_form_tokens_used where token_hash=pg_temp.h('fresh-t')), 'hourly job keeps 2h-old token';
  assert not exists (select 1 from public.contact_submissions where name='Old'), 'daily job removes 13-month-old message';
  assert exists (select 1 from public.contact_submissions where name='Recent'), 'daily job keeps 11-month-old message';
end $$;
\echo 'PASS cron commands: hourly purges >24h rate rows and >3h tokens, daily purges >12-month messages'

\echo '-- bad input'
set role service_role;
do $$ begin
  begin perform public.contact_submit('nothex', pg_temp.h('x'), 'a','a@b.c',null,'AI automation','0123456789',5,30,3600); raise exception 'bad hash accepted';
  exception when invalid_parameter_value then null; end;
end $$;
reset role;
\echo 'PASS bad input: malformed hash rejected'
