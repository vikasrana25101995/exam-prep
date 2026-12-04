-- Messages from the landing page contact form. Run once in Supabase → SQL Editor.
-- Read them in Table Editor → contact_messages (newest first: sort by created_at).
create table if not exists public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  email      text not null,
  message    text not null,
  created_at timestamptz not null default now()
);

-- Only the server (secret key) writes this table; no public policies.
alter table public.contact_messages enable row level security;

notify pgrst, 'reload schema';
