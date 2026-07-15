# itampeed — Portfolio of M. Bilal

Personal portfolio site for Muhammad Bilal Safdar (M. Bilal), built with Next.js 16, Tailwind CSS v4 and Supabase.

## Getting started

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Editing content

All personal text (name, email, socials, experience, services, stats) lives in one file: [`app/data.ts`](app/data.ts). Edit it and the whole site updates.

**Replace the placeholder photo:** put your photo in `public/` and update the `src="/profile.svg"` reference in `app/components/Hero.tsx` (a portrait around 4:5 with a plain background looks best inside the blob shape).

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

3. Copy `.env.local.example` to `.env.local` and fill in, from **Project Settings → API keys**:
   - `NEXT_PUBLIC_SUPABASE_URL` — the Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — the `anon` / `publishable` key
   - `SUPABASE_SERVICE_ROLE_KEY` — the `service_role` / `secret` key (never expose this in client code)

4. Restart the dev server, log in at `/admin`, and add projects — images upload to the `project-images` bucket automatically, and the site picks up changes immediately (public pages also revalidate every 60s).

## Deploy

Works out of the box on [Vercel](https://vercel.com/new) — remember to add the two Supabase env vars in the project settings.
