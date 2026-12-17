-- SAMPLE CONTENT for trying the admin end to end. Delete it before launch.
-- Every row has a slug starting with "sample-", so the dashboard counts them and
-- this removes them all:
--   delete from public.articles where slug like 'sample-%';
--   delete from public.projects where slug like 'sample-%';
--   delete from public.research_topics where slug like 'sample-%';
-- Run this only after supabase/migrations/20261216120000_content.sql.

insert into public.articles (slug, title, abstract, body, published_on, banner, featured, published) values
  ('sample-first-article', 'Sample: first article',
   'A placeholder article to check the blog layout. Delete it before launch.',
   'This is sample text. It shows how paragraphs are split.

A blank line starts a new paragraph. Replace this with real writing in the admin.',
   '2026-12-01', '', true, true),
  ('sample-draft-article', 'Sample: unpublished draft',
   'A draft that is not shown on the site.',
   'Drafts stay out of the public site until they are published.',
   '2026-12-05', '', false, false)
on conflict (slug) do nothing;

insert into public.projects (slug, title, client, year, summary, services, platforms, url, featured, published, position) values
  ('sample-project-one', 'Sample: project one', 'Sample client', 2026,
   'Placeholder project text. Replace with a real project before launch.',
   array['Web design', 'Development'], array['Web'], '', true, true, 0),
  ('sample-project-two', 'Sample: project two', 'Sample client', 2025,
   'A second placeholder, listed in the admin only.',
   array['Mobile apps'], array['iOS', 'Android'], '', false, true, 1)
on conflict (slug) do nothing;

insert into public.research_topics (slug, title, meta, body, position, published) values
  ('sample-users', 'Sample: who will use it', 'Users',
   'Placeholder research text. Replace with the real method before launch.', 0, true),
  ('sample-performance', 'Sample: how it performs', 'Performance',
   'A second placeholder topic.', 1, true)
on conflict (slug) do nothing;
