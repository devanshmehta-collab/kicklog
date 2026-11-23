-- Request-form submissions. Applied by the Supabase GitHub integration; safe to run by hand.
create table if not exists public.request_form_submissions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  whatsapp text,
  product text not null,
  size_colour text,
  budget text,
  notes text,
  ip text,
  owner_emailed boolean not null default false,
  reply_sent boolean not null default false
);

-- Row Level Security ON with no policies: the public (anon key) can neither read nor write.
-- Only the server, using the service_role key, can insert and read.
alter table public.request_form_submissions enable row level security;
