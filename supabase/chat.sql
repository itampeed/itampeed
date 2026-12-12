-- Chatbot tables for itampeed. Run once in the Supabase SQL editor (see README).
-- Only the server (service-role key) reads or writes these tables.
-- Row level security is on with no policies, so the anon key sees nothing.

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  ip_hash text,
  user_agent text
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists messages_conversation_id_idx
  on public.messages (conversation_id, created_at);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  conversation_id uuid references public.conversations(id) on delete set null,
  name text,
  contact text not null,
  project_summary text,
  budget text,
  timeline text
);

alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.leads enable row level security;
