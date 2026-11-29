-- 03 · Triggers, RLS policies, storage buckets, scheduled job
-- Roles: developer (everything, incl. delete) > admin > coordinator (CRM) / editor (content).
-- private.has_role(['admin']) is also true for developers.

-- ── Triggers ────────────────────────────────────────────────────
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
create trigger chat_messages_after after insert on public.chat_messages for each row execute function private.chat_on_message();
create trigger leads_log_status_change after update on public.leads for each row execute function public.log_lead_status_change();
create trigger leads_push_new after insert on public.leads for each row execute function private.notify_new_lead();
create trigger guard_profile_role before update on public.profiles for each row execute function private.guard_profile_role();
create trigger profiles_guard before update on public.profiles for each row execute function private.guard_profile();
create trigger profiles_protect_role before update on public.profiles for each row execute function public.protect_profile_role();
create trigger doctor_translations_set_updated_at before update on public.doctor_translations for each row execute function public.set_updated_at();
create trigger doctors_set_updated_at before update on public.doctors for each row execute function public.set_updated_at();
create trigger faq_translations_set_updated_at before update on public.faq_translations for each row execute function public.set_updated_at();
create trigger lead_offers_set_updated_at before update on public.lead_offers for each row execute function public.set_updated_at();
create trigger leads_set_updated_at before update on public.leads for each row execute function public.set_updated_at();
create trigger page_translations_set_updated_at before update on public.page_translations for each row execute function public.set_updated_at();
create trigger pages_set_updated_at before update on public.pages for each row execute function public.set_updated_at();
create trigger profiles_set_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger redirects_set_updated_at before update on public.redirects for each row execute function public.set_updated_at();
create trigger site_settings_set_updated_at before update on public.site_settings for each row execute function public.set_updated_at();
create trigger treatment_categories_set_updated_at before update on public.treatment_categories for each row execute function public.set_updated_at();
create trigger treatment_category_translations_set_updated_at before update on public.treatment_category_translations for each row execute function public.set_updated_at();
create trigger treatment_translations_set_updated_at before update on public.treatment_translations for each row execute function public.set_updated_at();
create trigger treatments_set_updated_at before update on public.treatments for each row execute function public.set_updated_at();

-- ── Policies: CRM (leads and everything attached to them) ───────
create policy "crm read" on public.leads for select to authenticated using (private.has_role(array['admin','coordinator']::public.app_role[]));
create policy "crm insert" on public.leads for insert to authenticated with check (private.has_role(array['admin','coordinator']::public.app_role[]));
create policy "crm update" on public.leads for update to authenticated using (private.has_role(array['admin','coordinator']::public.app_role[])) with check (private.has_role(array['admin','coordinator']::public.app_role[]));
create policy "admin delete" on public.leads for delete to authenticated using (private.has_role(array['developer']::public.app_role[]));
create policy "crm read" on public.lead_activities for select to authenticated using (private.has_role(array['admin','coordinator']::public.app_role[]));
create policy "crm insert own" on public.lead_activities for insert to authenticated with check (private.has_role(array['admin','coordinator']::public.app_role[]) and author_id = (select auth.uid()));
create policy "crm read" on public.lead_files for select to authenticated using (private.has_role(array['admin','coordinator']::public.app_role[]));
create policy "crm insert" on public.lead_files for insert to authenticated with check (private.has_role(array['admin','coordinator']::public.app_role[]));
create policy "admin delete" on public.lead_files for delete to authenticated using (private.has_role(array['developer']::public.app_role[]));
create policy "crm read" on public.lead_offers for select to authenticated using (private.has_role(array['admin','coordinator']::public.app_role[]));
create policy "crm insert" on public.lead_offers for insert to authenticated with check (private.has_role(array['admin','coordinator']::public.app_role[]) and created_by = (select auth.uid()));
create policy "crm update" on public.lead_offers for update to authenticated using (private.has_role(array['admin','coordinator']::public.app_role[])) with check (private.has_role(array['admin','coordinator']::public.app_role[]));

-- ── Policies: live chat ─────────────────────────────────────────
create policy "staff read threads" on public.chat_threads for select to authenticated using (private.has_role(array['admin','coordinator']::public.app_role[]));
create policy "staff update threads" on public.chat_threads for update to authenticated using (private.has_role(array['admin','coordinator']::public.app_role[]));
create policy "dev delete threads" on public.chat_threads for delete to authenticated using (private.has_role(array['developer']::public.app_role[]));
create policy "staff read messages" on public.chat_messages for select to authenticated using (private.has_role(array['admin','coordinator']::public.app_role[]));
create policy "staff write messages" on public.chat_messages for insert to authenticated with check (sender = 'staff' and staff_id = (select auth.uid()) and private.has_role(array['admin','coordinator']::public.app_role[]));

-- ── Policies: staff accounts ────────────────────────────────────
create policy "profiles: own row or staff" on public.profiles for select to authenticated using (id = (select auth.uid()) or private.has_role(array['admin','coordinator','editor']::public.app_role[]));
create policy "profiles: own row or admin" on public.profiles for update to authenticated using (id = (select auth.uid()) or private.has_role(array['admin']::public.app_role[])) with check (id = (select auth.uid()) or private.has_role(array['admin']::public.app_role[]));
create policy "admins manage invites" on public.staff_invites for all to authenticated using (private.has_role(array['admin']::public.app_role[])) with check (private.has_role(array['admin']::public.app_role[]));
create policy "own subs read" on public.push_subscriptions for select to authenticated using (user_id = auth.uid());
create policy "own subs insert" on public.push_subscriptions for insert to authenticated with check (user_id = auth.uid() and private.has_role(array['admin','coordinator','editor']::public.app_role[]));
create policy "own subs update" on public.push_subscriptions for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own subs delete" on public.push_subscriptions for delete to authenticated using (user_id = auth.uid());

-- ── Policies: site settings ─────────────────────────────────────
create policy "public read public settings" on public.site_settings for select to anon using (is_public);
create policy "staff read" on public.site_settings for select to authenticated using (is_public or private.has_role(array['admin','editor','coordinator']::public.app_role[]));
create policy "admins write" on public.site_settings for insert to authenticated with check (private.has_role(array['admin']::public.app_role[]));
create policy "admins update" on public.site_settings for update to authenticated using (private.has_role(array['admin']::public.app_role[])) with check (private.has_role(array['admin']::public.app_role[]));
create policy "editors write seo" on public.site_settings for insert to authenticated with check (key = any (array['seo','seo_keywords']) and private.has_role(array['editor']::public.app_role[]));
create policy "editors update seo" on public.site_settings for update to authenticated using (key = any (array['seo','seo_keywords']) and private.has_role(array['editor']::public.app_role[])) with check (key = any (array['seo','seo_keywords']) and private.has_role(array['editor']::public.app_role[]));
create policy "admins delete" on public.site_settings for delete to authenticated using (private.has_role(array['developer']::public.app_role[]));

-- ── Policies: statistics ────────────────────────────────────────
create policy "anon insert events" on public.site_events for insert to anon, authenticated with check (
  type = any (array['page_view','form_start','form_submit','form_step','whatsapp_click','phone_click','email_click','cta_click'])
  and coalesce(length(path), 0) <= 200 and coalesce(length(label), 0) <= 80
  and (locale is null or locale = any (array['tr','en','de','sq','fr','ru','ar'])));
create policy "staff read events" on public.site_events for select to authenticated using (private.has_role(array['admin','coordinator','editor']::public.app_role[]));
create policy "staff read presence" on public.site_presence for select to authenticated using (private.has_role(array['admin','coordinator','editor']::public.app_role[]));

-- ── Policies: blog and before/after ─────────────────────────────
create policy "public read published" on public.blog_posts for select to anon, authenticated using (status = 'published' and published_at <= now());
create policy "staff read" on public.blog_posts for select to authenticated using (private.has_role(array['admin','editor','coordinator']::public.app_role[]));
create policy "editors insert" on public.blog_posts for insert to authenticated with check (private.has_role(array['admin','editor']::public.app_role[]));
create policy "editors update" on public.blog_posts for update to authenticated using (private.has_role(array['admin','editor']::public.app_role[])) with check (private.has_role(array['admin','editor']::public.app_role[]));
create policy "editors delete" on public.blog_posts for delete to authenticated using (private.has_role(array['developer']::public.app_role[]));
create policy "public read published" on public.before_after for select to anon, authenticated using (published);
create policy "staff read" on public.before_after for select to authenticated using (private.has_role(array['admin','editor']::public.app_role[]));
create policy "editors insert" on public.before_after for insert to authenticated with check (private.has_role(array['admin','editor']::public.app_role[]));
create policy "editors update" on public.before_after for update to authenticated using (private.has_role(array['admin','editor']::public.app_role[]));
create policy "editors delete" on public.before_after for delete to authenticated using (private.has_role(array['developer']::public.app_role[]));

-- ── Policies: content tables (same pattern for each) ────────────
-- public reads active/published rows · staff reads all · admin+editor write · developer deletes
do $$
declare t text;
begin
  foreach t in array array['doctors','doctor_translations','faqs','faq_translations','pages','page_translations','redirects','seo_keywords',
                           'treatment_categories','treatment_category_translations','treatments','treatment_translations','treatment_doctors'] loop
    execute format('create policy "staff read" on public.%I for select to authenticated using (private.has_role(array[''admin'',''editor'',''coordinator'']::public.app_role[]))', t);
    execute format('create policy "admins delete" on public.%I for delete to authenticated using (private.has_role(array[''developer'']::public.app_role[]))', t);
    execute format('create policy "editors update" on public.%I for update to authenticated using (private.has_role(array[''admin'',''editor'']::public.app_role[])) with check (private.has_role(array[''admin'',''editor'']::public.app_role[]))', t);
    if t in ('redirects','seo_keywords') then
      execute format('create policy "editors write" on public.%I for insert to authenticated with check (private.has_role(array[''admin'',''editor'']::public.app_role[]))', t);
    else
      execute format('create policy "editors insert" on public.%I for insert to authenticated with check (private.has_role(array[''admin'',''editor'']::public.app_role[]))', t);
    end if;
  end loop;
end $$;
create policy "public read active categories" on public.treatment_categories for select to anon using (is_active);
create policy "public read active doctors" on public.doctors for select to anon using (is_active);
create policy "public read active redirects" on public.redirects for select to anon using (is_active);
create policy "public read active treatments" on public.treatments for select to anon using (is_active);
create policy "public read faqs" on public.faqs for select to anon using (true);
create policy "public read pages" on public.pages for select to anon using (true);
create policy "public read treatment doctors" on public.treatment_doctors for select to anon using (true);
create policy "public read published category translations" on public.treatment_category_translations for select to anon using (status = 'published');
create policy "public read published doctor translations" on public.doctor_translations for select to anon using (status = 'published');
create policy "public read published faq translations" on public.faq_translations for select to anon using (status = 'published');
create policy "public read published page translations" on public.page_translations for select to anon using (status = 'published');
create policy "public read published treatment translations" on public.treatment_translations for select to anon using (status = 'published');

-- ── Storage buckets ─────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('before-after', 'before-after', true, 5242880, '{image/jpeg,image/png,image/webp}'),
  ('blog', 'blog', true, 5242880, '{image/jpeg,image/png,image/webp}'),
  ('lead-files', 'lead-files', false, 10485760, '{image/jpeg,image/png,image/webp,image/heic,image/heif,application/pdf}'),
  ('site-media', 'site-media', true, 52428800, '{image/jpeg,image/png,image/webp,video/mp4,video/webm}');

create policy "ba images editors insert" on storage.objects for insert to authenticated with check (bucket_id = 'before-after' and private.has_role(array['admin','editor']::public.app_role[]));
create policy "ba images editors update" on storage.objects for update to authenticated using (bucket_id = 'before-after' and private.has_role(array['admin','editor']::public.app_role[]));
create policy "ba images editors delete" on storage.objects for delete to authenticated using (bucket_id = 'before-after' and private.has_role(array['developer']::public.app_role[]));
create policy "blog images editors insert" on storage.objects for insert to authenticated with check (bucket_id = 'blog' and private.has_role(array['admin','editor']::public.app_role[]));
create policy "blog images editors update" on storage.objects for update to authenticated using (bucket_id = 'blog' and private.has_role(array['admin','editor']::public.app_role[]));
create policy "blog images editors delete" on storage.objects for delete to authenticated using (bucket_id = 'blog' and private.has_role(array['developer']::public.app_role[]));
create policy "lead-files: crm read" on storage.objects for select to authenticated using (bucket_id = 'lead-files' and private.has_role(array['admin','coordinator']::public.app_role[]));
create policy "lead-files: crm upload" on storage.objects for insert to authenticated with check (bucket_id = 'lead-files' and private.has_role(array['admin','coordinator']::public.app_role[]));
create policy "lead-files: admin delete" on storage.objects for delete to authenticated using (bucket_id = 'lead-files' and private.has_role(array['developer']::public.app_role[]));
create policy "site media admins insert" on storage.objects for insert to authenticated with check (bucket_id = 'site-media' and private.has_role(array['admin']::public.app_role[]));
create policy "site media admins update" on storage.objects for update to authenticated using (bucket_id = 'site-media' and private.has_role(array['admin']::public.app_role[]));
create policy "site media admins delete" on storage.objects for delete to authenticated using (bucket_id = 'site-media' and private.has_role(array['developer']::public.app_role[]));

-- ── Push notifications for due follow-ups (needs pg_cron + pg_net enabled) ──
-- Enable in Dashboard → Database → Extensions: pg_cron, pg_net. Then:
select cron.schedule('push-due-followups', '*/10 * * * *', $$select private.push_call('{"type":"due"}'::jsonb)$$);
