# itampeed — Portfolio of M. Bilal

Personal portfolio site for Muhammad Bilal Safdar (M. Bilal), built with Next.js 16, Tailwind CSS v4 and Supabase.

## Getting started

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Editing content

All personal text (name, email, socials, experience, services, stats) lives in one file: [`app/data.ts`](app/data.ts). Edit it and the whole site updates.

**Photo:** the right column of the hero now holds the Dusty AI chat, so the old blob photo is not on the page. Add a portrait in `app/components/Hero.tsx` if you want it back.

**Set your real email** in `app/data.ts` (`profile.email`) — it currently uses a placeholder.

## Admin dashboard

Manage portfolio projects at **`/admin`** — add projects with multiple images, or delete them. Default credentials are `Admin` / `admin@1235`; override them with `ADMIN_USERNAME` / `ADMIN_PASSWORD` in `.env.local` (do this before deploying publicly — the defaults are well known once shared).

The dashboard needs Supabase connected (below), including the `SUPABASE_SERVICE_ROLE_KEY`, which is used server-side to write projects and upload images.

## Connecting Supabase (portfolio projects)

The homepage slider and `/portfolio` page load projects from Supabase. Until it's configured, sample placeholder projects are shown.

1. Create a project at [supabase.com](https://supabase.com) (free tier is fine).

2. In the SQL editor, run:

```sql
-- Projects table
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text,          -- e.g. 'Web', 'Mobile', 'AI' (becomes a filter chip)
  description text,
  image_urls text[] default '{}',  -- multiple screenshots per project
  live_url text,          -- link to the live project
  tags text[],            -- e.g. '{Next.js,Supabase}'
  sort_order int default 0,
  created_at timestamptz default now()
);

-- Public read access for the anon key
alter table public.projects enable row level security;
create policy "Public read" on public.projects for select using (true);

-- Public bucket for project screenshots (uploads go through /admin)
insert into storage.buckets (id, name, public)
values ('project-images', 'project-images', true);
```

3. Copy `.env.example` to `.env.local` and fill in, from **Project Settings → API keys**:
   - `NEXT_PUBLIC_SUPABASE_URL` — the Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — the `anon` / `publishable` key
   - `SUPABASE_SERVICE_ROLE_KEY` — the `service_role` / `secret` key (never expose this in client code)

4. Restart the dev server, log in at `/admin`, and add projects — images upload to the `project-images` bucket automatically, and the site picks up changes immediately (public pages also revalidate every 60s).

## AI chatbot

**Dusty AI** is a chat card in the right column of the hero section of the home page.
It greets the visitor, and when a question is sent it opens full screen over the page
(minimise with the ✕ button or Escape). It answers only from `data/knowledge.md`,
streams its replies, saves conversations and leads to Supabase, and emails you each lead.

**1. Create the chat tables.** In the Supabase SQL editor, run
[`supabase/chat.sql`](supabase/chat.sql). It creates `conversations`, `messages`,
`leads` and `answer_cache` with row level security on and no public policies, so only
the server key can read them.

**2. Add the env vars** to `.env.local` (see [`.env.example`](.env.example)):

| Variable | Purpose |
| --- | --- |
| `LLM_API_KEY` | Key for the AI provider. The bot is off without it. |
| `LLM_BASE_URL` | Any OpenAI-compatible endpoint. For Gemini use `https://generativelanguage.googleapis.com/v1beta/openai`. |
| `LLM_MODEL` | Model id. For Gemini use `gemini-3-flash-preview`: it starts replying in about 1–2 s. Slow models such as `gemini-3.5-flash` can take 30 s before the first word. |
| `LLM_MAX_TOKENS` | Hard cap on output tokens per reply (default 500). |
| `LLM_REASONING_EFFORT` | Optional thinking hint, e.g. `minimal` or `low`. A short think means a faster first word. Leave empty for providers that do not support it. |
| `RESEND_API_KEY`, `LEAD_NOTIFY_EMAIL`, `LEAD_FROM_EMAIL` | Lead email through [Resend](https://resend.com). Skip them and leads are only saved in Supabase. |
| `CHAT_IP_SALT` | Any long random string. IPs are hashed with it, never stored raw. |
| `NEXT_PUBLIC_SITE_URL` | Public URL, e.g. `https://itampeed.vercel.app`. Used by the origin check. |

**3. Edit the knowledge base.** All facts the bot may use live in
[`data/knowledge.md`](data/knowledge.md). Items marked **NOT PUBLIC** make the bot say
it does not know and offer to pass the question to you. Restart the server after an
edit in production, or deploy again.

**4. Read the chats.** `/admin/chats` (same login) lists leads and recent transcripts.

**Answer cache.** The first question of a chat is cached for 7 days, so asking the
same thing again returns the saved answer without calling the model. Case and
punctuation are ignored. Cached answers live in memory per server instance and in
the Supabase `answer_cache` table (shared by all Vercel instances once the SQL is
run). Follow-up turns, lead-saving turns and errors are never cached. The cache key
includes a hash of the rules and `data/knowledge.md`, so editing the knowledge base
invalidates old answers. Full step list and test results: [`AI_WORKFLOW.md`](AI_WORKFLOW.md).

Code map: `app/api/chat/route.ts` (streaming API, validation, rate limit, tool call),
`lib/chat/*` (config, prompt, LLM client, rate limit, cache, storage, email),
`app/components/ChatHero.tsx` (the chat interface in the hero, plus the floating
"Chat with Dusty" button at the bottom right that opens it full screen),
`public/dusty-chat.gif` (the animated mascot that lifts a dumbbell).

Notes:

- Rate limits are 20 messages per 10 minutes and 100 per day per IP. The counter is in
  memory, so each server instance counts on its own. Move it to Upstash Redis for exact
  global limits.
- `save_lead` is a real tool call: the bot saves a lead only after the visitor gives a
  contact detail and agrees to be contacted.
- Set a spending cap on the AI provider dashboard before you share the link.

## Deploy

Works out of the box on [Vercel](https://vercel.com/new) — remember to add the two Supabase env vars in the project settings.
