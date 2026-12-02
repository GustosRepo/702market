create table if not exists public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  submission_type text not null check (submission_type in ('contact', 'podcast_story', 'podcast_chisme')),
  first_name text not null default '',
  last_name text not null default '',
  email text not null,
  subject text not null default '',
  message text not null,
  newsletter_opt_in boolean not null default false,
  status text not null default 'new' check (status in ('new', 'read', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists contact_submissions_status_created_idx
  on public.contact_submissions(status, created_at desc);

alter table public.contact_submissions enable row level security;

revoke all on public.contact_submissions from public, anon, authenticated;
grant select, insert, update on public.contact_submissions to service_role;

notify pgrst, 'reload schema';
