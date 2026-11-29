-- 04 · Minimum rows the app expects (no demo data)
insert into public.push_config (id) values (1) on conflict do nothing;

-- After you create your own account in Supabase Auth (Dashboard → Authentication → Add user),
-- make it the developer (full access). Replace the e-mail:
-- update public.profiles set role = 'developer', username = 'admin' where email = 'you@example.com';
