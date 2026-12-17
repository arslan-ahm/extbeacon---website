-- ExtBeacon content tables: the Supervise admin writes them, the public site reads them.
-- Not applied automatically. Run it in the Supabase SQL editor, or with `supabase db push`.

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 1 and 140),
  abstract text not null check (char_length(abstract) between 1 and 300),
  body text not null check (char_length(body) > 0),
  published_on date not null,
  banner text not null default '',
  featured boolean not null default false,
  published boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 1 and 120),
  client text not null check (char_length(client) between 1 and 120),
  year integer not null check (year between 2000 and 2100),
  summary text not null check (char_length(summary) between 1 and 300),
  services text[] not null default '{}',
  platforms text[] not null default '{}'
    check (platforms <@ array['Web', 'iOS', 'Android', 'Desktop', 'Cloud']::text[]),
  url text not null default '',
  featured boolean not null default false,
  published boolean not null default false,
  position integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.research_topics (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 1 and 120),
  meta text not null check (char_length(meta) between 1 and 40),
  body text not null check (char_length(body) between 1 and 600),
  position integer not null default 0,
  published boolean not null default false,
  updated_at timestamptz not null default now()
);

-- Row level security: anonymous visitors may read published rows only. The site's server
-- uses the service-role key, which bypasses RLS. No write policy is granted to anyone else.
alter table public.articles enable row level security;
alter table public.projects enable row level security;
alter table public.research_topics enable row level security;

create policy "Published articles are readable" on public.articles
  for select using (published);
create policy "Published projects are readable" on public.projects
  for select using (published);
create policy "Published research topics are readable" on public.research_topics
  for select using (published);
