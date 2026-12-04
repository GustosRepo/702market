create table public.submission_limits (
  bucket text primary key,
  expires_at timestamptz not null,
  attempts integer not null
);
create index submission_limits_expiration on public.submission_limits(expires_at);
alter table public.submission_limits enable row level security;
revoke all on public.submission_limits from public, anon, authenticated;

create function public.consume_submission_attempt(scope text, identity_hash text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  maximum integer;
  allowed boolean;
begin
  maximum := case scope when 'contact' then 10 when 'vendor' then 8 end;
  if maximum is null or identity_hash is null or identity_hash !~ '^[0-9a-f]{64}$' then
    return false;
  end if;
  delete from public.submission_limits where expires_at <= now();
  insert into public.submission_limits as current_bucket values
    (scope || ':' || identity_hash, now() + interval '15 minutes', 1)
  on conflict (bucket) do update set attempts = current_bucket.attempts + 1
    where current_bucket.attempts < maximum
  returning true into allowed;
  return coalesce(allowed, false);
end;
$$;
revoke all on function public.consume_submission_attempt(text,text) from public, anon, authenticated;
grant execute on function public.consume_submission_attempt(text,text) to service_role;
