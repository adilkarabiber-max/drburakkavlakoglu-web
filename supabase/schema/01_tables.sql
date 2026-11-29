-- 01 · Types, tables, constraints, indexes, RLS switch
-- Adapted from the Esviora kit for drburakkavlakoglu.com (structure only, no data).
-- Run in order: 01 → 02 → 03 → 04 in the Supabase SQL editor of a NEW project.

create extension if not exists pgcrypto with schema extensions;
create schema if not exists private;

create type public.activity_type as enum ('note', 'call', 'whatsapp', 'email', 'status_change', 'offer', 'document');
create type public.app_role as enum ('admin', 'coordinator', 'editor', 'developer');
create type public.content_status as enum ('draft', 'review', 'published');
create type public.lead_status as enum ('new', 'contacted', 'medical_review', 'offer_sent', 'booked', 'completed', 'lost');
create type public.locale as enum ('tr', 'en', 'de', 'sq', 'fr', 'ru', 'ar');

create table private.visitor_salts (
  day date not null,
  salt bytea not null
);

create table public.before_after (
  id uuid default gen_random_uuid() not null,
  category text not null,
  caption text,
  timeframe text,
  before_url text not null,
  after_url text not null,
  locales text[] default '{tr,en}'::text[] not null,
  consent_confirmed boolean not null,
  consent_by uuid,
  published boolean default true not null,
  sort integer default 0 not null,
  created_at timestamp with time zone default now() not null
);

create table public.blog_posts (
  id uuid default gen_random_uuid() not null,
  locale text not null,
  slug text not null,
  title text not null,
  excerpt text,
  body text default ''::text not null,
  category text,
  cover_url text,
  cover_alt text,
  meta_title text,
  meta_description text,
  focus_keyword text,
  noindex boolean default false not null,
  status text default 'draft'::text not null,
  published_at timestamp with time zone,
  author_id uuid,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);

create table public.chat_messages (
  id bigint generated always as identity not null,
  thread_id uuid not null,
  sender text not null,
  staff_id uuid,
  body text not null,
  created_at timestamp with time zone default now() not null
);

create table public.chat_threads (
  id uuid default gen_random_uuid() not null,
  token_hash text not null,
  name text,
  contact text,
  locale text default 'tr'::text not null,
  page text,
  country text,
  consent_at timestamp with time zone default now() not null,
  status text default 'open'::text not null,
  unread_staff integer default 0 not null,
  last_message_at timestamp with time zone default now() not null,
  last_preview text,
  lead_id uuid,
  created_at timestamp with time zone default now() not null
);

create table public.doctors (
  id uuid default gen_random_uuid() not null,
  full_name text not null,
  title text,
  license_no text,
  photo_path text,
  is_active boolean default true not null,
  sort_order integer default 0 not null,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);

create table public.doctor_translations (
  doctor_id uuid not null,
  locale public.locale not null,
  specialty text not null,
  bio text,
  status public.content_status default 'draft'::public.content_status not null,
  updated_at timestamp with time zone default now() not null
);

create table public.faqs (
  id uuid default gen_random_uuid() not null,
  treatment_id uuid,
  sort_order integer default 0 not null,
  created_at timestamp with time zone default now() not null
);

create table public.faq_translations (
  faq_id uuid not null,
  locale public.locale not null,
  question text not null,
  answer text not null,
  status public.content_status default 'draft'::public.content_status not null,
  updated_at timestamp with time zone default now() not null
);

create table public.lead_activities (
  id uuid default gen_random_uuid() not null,
  lead_id uuid not null,
  author_id uuid,
  type public.activity_type not null,
  body text,
  meta jsonb default '{}'::jsonb not null,
  created_at timestamp with time zone default now() not null
);

create table public.lead_files (
  id uuid default gen_random_uuid() not null,
  lead_id uuid not null,
  storage_path text not null,
  file_name text not null,
  mime_type text not null,
  size_bytes bigint not null,
  kind text default 'photo'::text not null,
  uploaded_at timestamp with time zone default now() not null
);

create table public.lead_offers (
  id uuid default gen_random_uuid() not null,
  lead_id uuid not null,
  package_name text not null,
  amount numeric(10,2) not null,
  currency character(3) default 'EUR'::bpchar not null,
  includes text[] default '{}'::text[] not null,
  valid_until date,
  status text default 'draft'::text not null,
  created_by uuid,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);

create table public.leads (
  id uuid default gen_random_uuid() not null,
  lead_no bigint generated always as identity not null,
  status public.lead_status default 'new'::public.lead_status not null,
  locale public.locale not null,
  full_name text not null,
  phone_country character(2) not null,
  phone_e164 text not null,
  whatsapp boolean default true not null,
  email text,
  category_id uuid,
  treatment_id uuid,
  preferred_period text,
  details jsonb default '{}'::jsonb not null,
  source jsonb default '{}'::jsonb not null,
  consent_health_data boolean not null,
  consent_text_version text not null,
  consent_at timestamp with time zone default now() not null,
  assigned_to uuid,
  last_contact_at timestamp with time zone,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null,
  next_action_at timestamp with time zone,
  next_action text,
  treatment_date date,
  stage text,
  due_notified_at timestamp with time zone
);

create table public.pages (
  id uuid default gen_random_uuid() not null,
  key text not null,
  page_type text default 'page'::text not null,
  show_in_menu boolean default false not null,
  indexable boolean default true not null,
  sort_order integer default 0 not null,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);

create table public.page_translations (
  page_id uuid not null,
  locale public.locale not null,
  title text not null,
  slug text not null,
  intro text,
  body jsonb default '[]'::jsonb not null,
  seo_title text,
  seo_description text,
  focus_keyword text,
  secondary_keywords text[] default '{}'::text[] not null,
  og_image_path text,
  status public.content_status default 'draft'::public.content_status not null,
  updated_by uuid,
  updated_at timestamp with time zone default now() not null,
  published_at timestamp with time zone
);

create table public.profiles (
  id uuid not null,
  full_name text,
  email text,
  role public.app_role,
  languages public.locale[] default '{}'::public.locale[] not null,
  is_active boolean default true not null,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null,
  username text
);

create table public.push_config (
  id integer default 1 not null,
  vapid_public text,
  vapid_private_jwk jsonb,
  trigger_secret text default encode(extensions.gen_random_bytes(24), 'hex'::text) not null
);

create table public.push_subscriptions (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  endpoint text not null,
  p256dh text not null,
  auth text not null,
  device text,
  prefs jsonb default '{"due": true, "new_lead": true}'::jsonb not null,
  created_at timestamp with time zone default now() not null,
  last_used_at timestamp with time zone
);

create table public.redirects (
  id uuid default gen_random_uuid() not null,
  source_path text not null,
  target_path text,
  status_code smallint default 301 not null,
  is_active boolean default true not null,
  hits bigint default 0 not null,
  notes text,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);

create table public.seo_keywords (
  id uuid default gen_random_uuid() not null,
  keyword text not null,
  locale public.locale not null,
  target_path text,
  priority text default 'medium'::text not null,
  intent text,
  cluster text,
  notes text,
  last_position numeric(5,1),
  last_checked_at timestamp with time zone,
  created_at timestamp with time zone default now() not null
);

create table public.site_events (
  id bigint generated always as identity not null,
  created_at timestamp with time zone default now() not null,
  type text not null,
  path text,
  locale text,
  label text,
  country text,
  region text,
  city text,
  visitor text,
  device text,
  referrer text,
  lat numeric(4,1),
  lon numeric(4,1),
  channel text,
  src text,
  medium text,
  campaign text
);

create table public.site_presence (
  visitor text not null,
  country text,
  region text,
  city text,
  path text,
  device text,
  locale text,
  first_seen timestamp with time zone default now() not null,
  last_seen timestamp with time zone default now() not null,
  lat numeric(4,1),
  lon numeric(4,1)
);

create table public.site_settings (
  key text not null,
  value jsonb not null,
  is_public boolean default false not null,
  updated_at timestamp with time zone default now() not null
);

create table public.staff_invites (
  email text not null,
  role public.app_role not null,
  full_name text,
  invited_by uuid,
  created_at timestamp with time zone default now() not null
);

create table public.treatment_categories (
  id uuid default gen_random_uuid() not null,
  key text not null,
  sort_order integer default 0 not null,
  is_active boolean default true not null,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);

create table public.treatment_category_translations (
  category_id uuid not null,
  locale public.locale not null,
  name text not null,
  slug text not null,
  description text,
  seo_title text,
  seo_description text,
  status public.content_status default 'draft'::public.content_status not null,
  updated_at timestamp with time zone default now() not null
);

create table public.treatments (
  id uuid default gen_random_uuid() not null,
  category_id uuid not null,
  key text not null,
  sort_order integer default 0 not null,
  is_active boolean default true not null,
  show_quote_box boolean default true not null,
  facts jsonb default '{}'::jsonb not null,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);

create table public.treatment_doctors (
  treatment_id uuid not null,
  doctor_id uuid not null
);

create table public.treatment_translations (
  treatment_id uuid not null,
  locale public.locale not null,
  title text not null,
  slug text not null,
  intro text,
  body jsonb default '[]'::jsonb not null,
  seo_title text,
  seo_description text,
  focus_keyword text,
  secondary_keywords text[] default '{}'::text[] not null,
  og_image_path text,
  status public.content_status default 'draft'::public.content_status not null,
  updated_by uuid,
  updated_at timestamp with time zone default now() not null,
  published_at timestamp with time zone
);

-- Primary keys
alter table public.before_after add constraint before_after_pkey primary key (id);
alter table public.blog_posts add constraint blog_posts_pkey primary key (id);
alter table public.chat_messages add constraint chat_messages_pkey primary key (id);
alter table public.chat_threads add constraint chat_threads_pkey primary key (id);
alter table public.doctor_translations add constraint doctor_translations_pkey primary key (doctor_id, locale);
alter table public.doctors add constraint doctors_pkey primary key (id);
alter table public.faq_translations add constraint faq_translations_pkey primary key (faq_id, locale);
alter table public.faqs add constraint faqs_pkey primary key (id);
alter table public.lead_activities add constraint lead_activities_pkey primary key (id);
alter table public.lead_files add constraint lead_files_pkey primary key (id);
alter table public.lead_offers add constraint lead_offers_pkey primary key (id);
alter table public.leads add constraint leads_pkey primary key (id);
alter table public.page_translations add constraint page_translations_pkey primary key (page_id, locale);
alter table public.pages add constraint pages_pkey primary key (id);
alter table private.visitor_salts add constraint visitor_salts_pkey primary key (day);
alter table public.profiles add constraint profiles_pkey primary key (id);
alter table public.push_config add constraint push_config_pkey primary key (id);
alter table public.push_subscriptions add constraint push_subscriptions_pkey primary key (id);
alter table public.redirects add constraint redirects_pkey primary key (id);
alter table public.seo_keywords add constraint seo_keywords_pkey primary key (id);
alter table public.site_events add constraint site_events_pkey primary key (id);
alter table public.site_presence add constraint site_presence_pkey primary key (visitor);
alter table public.site_settings add constraint site_settings_pkey primary key (key);
alter table public.staff_invites add constraint staff_invites_pkey primary key (email);
alter table public.treatment_categories add constraint treatment_categories_pkey primary key (id);
alter table public.treatment_category_translations add constraint treatment_category_translations_pkey primary key (category_id, locale);
alter table public.treatment_doctors add constraint treatment_doctors_pkey primary key (treatment_id, doctor_id);
alter table public.treatment_translations add constraint treatment_translations_pkey primary key (treatment_id, locale);
alter table public.treatments add constraint treatments_pkey primary key (id);

-- Unique
alter table public.blog_posts add constraint blog_posts_locale_slug_key unique (locale, slug);
alter table public.lead_files add constraint lead_files_storage_path_key unique (storage_path);
alter table public.leads add constraint leads_lead_no_key unique (lead_no);
alter table public.page_translations add constraint page_translations_locale_slug_key unique (locale, slug);
alter table public.pages add constraint pages_key_key unique (key);
alter table public.push_subscriptions add constraint push_subscriptions_endpoint_key unique (endpoint);
alter table public.redirects add constraint redirects_source_path_key unique (source_path);
alter table public.seo_keywords add constraint seo_keywords_locale_keyword_key unique (locale, keyword);
alter table public.treatment_categories add constraint treatment_categories_key_key unique (key);
alter table public.treatment_category_translations add constraint treatment_category_translations_locale_slug_key unique (locale, slug);
alter table public.treatment_translations add constraint treatment_translations_locale_slug_key unique (locale, slug);
alter table public.treatments add constraint treatments_key_key unique (key);

-- Checks
alter table public.before_after add constraint before_after_after_url_check check (after_url ~~ 'https://%'::text);
alter table public.before_after add constraint before_after_before_url_check check (before_url ~~ 'https://%'::text);
alter table public.before_after add constraint before_after_caption_check check (char_length(caption) <= 160);
alter table public.before_after add constraint before_after_category_check check (category = any (array['bariatric','metabolic','oncologic']));
alter table public.before_after add constraint before_after_consent_confirmed_check check (consent_confirmed);
alter table public.before_after add constraint before_after_locales_check check ((locales <@ array['tr','en','de','sq','fr','ru','ar']) and (cardinality(locales) > 0));
alter table public.before_after add constraint before_after_timeframe_check check (char_length(timeframe) <= 40);
alter table public.blog_posts add constraint blog_posts_body_check check (length(body) <= 60000);
alter table public.blog_posts add constraint blog_posts_category_check check (category = any (array['bariatric','metabolic','oncologic']));
alter table public.blog_posts add constraint blog_posts_cover_alt_check check (length(cover_alt) <= 200);
alter table public.blog_posts add constraint blog_posts_cover_url_check check ((cover_url is null) or (cover_url ~ '^https://'));
alter table public.blog_posts add constraint blog_posts_excerpt_check check (length(excerpt) <= 400);
alter table public.blog_posts add constraint blog_posts_focus_keyword_check check (length(focus_keyword) <= 80);
alter table public.blog_posts add constraint blog_posts_locale_check check (locale = any (array['tr','en','de','sq','fr','ru','ar']));
alter table public.blog_posts add constraint blog_posts_meta_description_check check (length(meta_description) <= 300);
alter table public.blog_posts add constraint blog_posts_meta_title_check check (length(meta_title) <= 120);
alter table public.blog_posts add constraint blog_posts_slug_check check ((slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$') and (length(slug) <= 90));
alter table public.blog_posts add constraint blog_posts_status_check check (status = any (array['draft','published']));
alter table public.blog_posts add constraint blog_posts_title_check check ((length(title) >= 1) and (length(title) <= 160));
alter table public.chat_messages add constraint chat_messages_body_check check ((char_length(body) >= 1) and (char_length(body) <= 2000));
alter table public.chat_messages add constraint chat_messages_sender_check check (sender = any (array['visitor','staff','system']));
alter table public.chat_threads add constraint chat_threads_contact_check check (char_length(contact) <= 120);
alter table public.chat_threads add constraint chat_threads_country_check check (char_length(country) <= 2);
alter table public.chat_threads add constraint chat_threads_locale_check check (locale = any (array['tr','en','de','sq','fr','ru','ar']));
alter table public.chat_threads add constraint chat_threads_name_check check (char_length(name) <= 80);
alter table public.chat_threads add constraint chat_threads_page_check check (char_length(page) <= 300);
alter table public.chat_threads add constraint chat_threads_status_check check (status = any (array['open','closed']));
alter table public.lead_files add constraint lead_files_kind_check check (kind = any (array['photo','xray','report','other']));
alter table public.lead_files add constraint lead_files_size_bytes_check check ((size_bytes > 0) and (size_bytes <= 20971520));
alter table public.lead_offers add constraint lead_offers_amount_check check (amount >= 0);
alter table public.lead_offers add constraint lead_offers_status_check check (status = any (array['draft','sent','accepted','declined','expired']));
alter table public.leads add constraint leads_consent_health_data_check check (consent_health_data or ((source ->> 'channel') = 'meta'));
alter table public.leads add constraint leads_next_action_check check ((next_action is null) or (length(next_action) <= 200));
alter table public.leads add constraint leads_phone_e164_check check (phone_e164 ~ '^\+[1-9][0-9]{6,14}$');
alter table public.leads add constraint leads_stage_check check ((stage is null) or (stage ~ '^[a-z0-9_-]{1,40}$'));
alter table public.pages add constraint pages_page_type_check check (page_type = any (array['page','legal','landing','blog']));
alter table public.profiles add constraint profiles_username_check check ((username is null) or (username ~ '^[a-z0-9][a-z0-9._-]{2,29}$'));
alter table public.push_config add constraint push_config_id_check check (id = 1);
alter table public.push_subscriptions add constraint push_subscriptions_auth_check check ((length(auth) >= 10) and (length(auth) <= 60));
alter table public.push_subscriptions add constraint push_subscriptions_device_check check (length(device) <= 120);
alter table public.push_subscriptions add constraint push_subscriptions_endpoint_check check ((endpoint ~ '^https://') and (length(endpoint) <= 1000));
alter table public.push_subscriptions add constraint push_subscriptions_p256dh_check check ((length(p256dh) >= 40) and (length(p256dh) <= 200));
alter table public.redirects add constraint redirects_check check ((status_code = 410) or (target_path is not null));
alter table public.redirects add constraint redirects_source_path_check check (source_path ~ '^/');
alter table public.redirects add constraint redirects_status_code_check check (status_code = any (array[301, 302, 410]));
alter table public.redirects add constraint redirects_target_path_check check ((target_path is null) or (target_path ~ '^(/|https://)'));
alter table public.seo_keywords add constraint seo_keywords_intent_check check (intent = any (array['commercial','price','local','info','trust','brand']));
alter table public.seo_keywords add constraint seo_keywords_priority_check check (priority = any (array['high','medium','low']));
alter table public.site_events add constraint site_events_campaign_check check (length(campaign) <= 150);
alter table public.site_events add constraint site_events_channel_check check ((channel is null) or (channel = any (array['organic_search','paid_search','organic_social','paid_social','ai','email','display','referral','other_campaign','direct'])));
alter table public.site_events add constraint site_events_city_check check (length(city) <= 80);
alter table public.site_events add constraint site_events_country_check check ((country is null) or (country ~ '^[A-Z]{2}$'));
alter table public.site_events add constraint site_events_device_check check (device = any (array['mobile','tablet','desktop']));
alter table public.site_events add constraint site_events_lat_check check ((lat >= -90) and (lat <= 90));
alter table public.site_events add constraint site_events_lon_check check ((lon >= -180) and (lon <= 180));
alter table public.site_events add constraint site_events_medium_check check (length(medium) <= 100);
alter table public.site_events add constraint site_events_referrer_check check (length(referrer) <= 120);
alter table public.site_events add constraint site_events_region_check check (length(region) <= 80);
alter table public.site_events add constraint site_events_src_check check (length(src) <= 120);
alter table public.site_events add constraint site_events_visitor_check check ((visitor is null) or (visitor ~ '^[0-9a-f]{16}$'));
alter table public.site_presence add constraint site_presence_lat_check check ((lat >= -90) and (lat <= 90));
alter table public.site_presence add constraint site_presence_lon_check check ((lon >= -180) and (lon <= 180));
alter table public.site_presence add constraint site_presence_visitor_check check (visitor ~ '^[0-9a-f]{16}$');
alter table public.staff_invites add constraint staff_invites_email_check check ((email = lower(email)) and (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'));

-- Foreign keys
alter table public.before_after add constraint before_after_consent_by_fkey foreign key (consent_by) references auth.users(id);
alter table public.blog_posts add constraint blog_posts_author_id_fkey foreign key (author_id) references public.profiles(id) on delete set null;
alter table public.chat_messages add constraint chat_messages_staff_id_fkey foreign key (staff_id) references auth.users(id);
alter table public.chat_messages add constraint chat_messages_thread_id_fkey foreign key (thread_id) references public.chat_threads(id) on delete cascade;
alter table public.chat_threads add constraint chat_threads_lead_id_fkey foreign key (lead_id) references public.leads(id) on delete set null;
alter table public.doctor_translations add constraint doctor_translations_doctor_id_fkey foreign key (doctor_id) references public.doctors(id) on delete cascade;
alter table public.faq_translations add constraint faq_translations_faq_id_fkey foreign key (faq_id) references public.faqs(id) on delete cascade;
alter table public.faqs add constraint faqs_treatment_id_fkey foreign key (treatment_id) references public.treatments(id) on delete cascade;
alter table public.lead_activities add constraint lead_activities_author_id_fkey foreign key (author_id) references public.profiles(id) on delete set null;
alter table public.lead_activities add constraint lead_activities_lead_id_fkey foreign key (lead_id) references public.leads(id) on delete cascade;
alter table public.lead_files add constraint lead_files_lead_id_fkey foreign key (lead_id) references public.leads(id) on delete cascade;
alter table public.lead_offers add constraint lead_offers_created_by_fkey foreign key (created_by) references public.profiles(id) on delete set null;
alter table public.lead_offers add constraint lead_offers_lead_id_fkey foreign key (lead_id) references public.leads(id) on delete cascade;
alter table public.leads add constraint leads_assigned_to_fkey foreign key (assigned_to) references public.profiles(id) on delete set null;
alter table public.leads add constraint leads_category_id_fkey foreign key (category_id) references public.treatment_categories(id) on delete set null;
alter table public.leads add constraint leads_treatment_id_fkey foreign key (treatment_id) references public.treatments(id) on delete set null;
alter table public.page_translations add constraint page_translations_page_id_fkey foreign key (page_id) references public.pages(id) on delete cascade;
alter table public.page_translations add constraint page_translations_updated_by_fkey foreign key (updated_by) references public.profiles(id) on delete set null;
alter table public.profiles add constraint profiles_id_fkey foreign key (id) references auth.users(id) on delete cascade;
alter table public.push_subscriptions add constraint push_subscriptions_user_id_fkey foreign key (user_id) references public.profiles(id) on delete cascade;
alter table public.staff_invites add constraint staff_invites_invited_by_fkey foreign key (invited_by) references auth.users(id) on delete set null;
alter table public.treatment_category_translations add constraint treatment_category_translations_category_id_fkey foreign key (category_id) references public.treatment_categories(id) on delete cascade;
alter table public.treatment_doctors add constraint treatment_doctors_doctor_id_fkey foreign key (doctor_id) references public.doctors(id) on delete cascade;
alter table public.treatment_doctors add constraint treatment_doctors_treatment_id_fkey foreign key (treatment_id) references public.treatments(id) on delete cascade;
alter table public.treatment_translations add constraint treatment_translations_treatment_id_fkey foreign key (treatment_id) references public.treatments(id) on delete cascade;
alter table public.treatment_translations add constraint treatment_translations_updated_by_fkey foreign key (updated_by) references public.profiles(id) on delete set null;
alter table public.treatments add constraint treatments_category_id_fkey foreign key (category_id) references public.treatment_categories(id) on delete restrict;

-- Indexes
create index blog_posts_pub_idx on public.blog_posts using btree (locale, status, published_at desc);
create index chat_messages_thread on public.chat_messages using btree (thread_id, id);
create index chat_threads_last on public.chat_threads using btree (last_message_at desc);
create index faqs_treatment_id_idx on public.faqs using btree (treatment_id);
create index lead_activities_author_id_idx on public.lead_activities using btree (author_id);
create index lead_activities_lead_id_idx on public.lead_activities using btree (lead_id, created_at desc);
create index lead_files_lead_id_idx on public.lead_files using btree (lead_id);
create index lead_offers_created_by_idx on public.lead_offers using btree (created_by);
create index lead_offers_lead_id_idx on public.lead_offers using btree (lead_id);
create index leads_assigned_to_idx on public.leads using btree (assigned_to);
create index leads_category_id_idx on public.leads using btree (category_id);
create index leads_created_at_idx on public.leads using btree (created_at desc);
create index leads_next_action_idx on public.leads using btree (next_action_at) where (next_action_at is not null);
create index leads_stage_idx on public.leads using btree (stage);
create index leads_status_created_idx on public.leads using btree (status, created_at desc);
create index leads_status_idx on public.leads using btree (status);
create index leads_treatment_id_idx on public.leads using btree (treatment_id);
create index page_translations_updated_by_idx on public.page_translations using btree (updated_by);
create index site_events_channel_idx on public.site_events using btree (created_at) where (channel is not null);
create index site_events_created_idx on public.site_events using btree (created_at desc);
create index site_events_type_idx on public.site_events using btree (type, created_at desc);
create index treatment_doctors_doctor_id_idx on public.treatment_doctors using btree (doctor_id);
create index treatment_translations_updated_by_idx on public.treatment_translations using btree (updated_by);
create index treatments_category_id_idx on public.treatments using btree (category_id);
create unique index leads_meta_lead_id_uidx on public.leads using btree ((source ->> 'meta_lead_id')) where (source ? 'meta_lead_id');
create unique index profiles_username_key on public.profiles using btree (lower(username));

-- Row level security on every table (policies are in 03_policies.sql)
alter table public.before_after enable row level security;
alter table public.blog_posts enable row level security;
alter table public.chat_messages enable row level security;
alter table public.chat_threads enable row level security;
alter table public.doctor_translations enable row level security;
alter table public.doctors enable row level security;
alter table public.faq_translations enable row level security;
alter table public.faqs enable row level security;
alter table public.lead_activities enable row level security;
alter table public.lead_files enable row level security;
alter table public.lead_offers enable row level security;
alter table public.leads enable row level security;
alter table public.page_translations enable row level security;
alter table public.pages enable row level security;
alter table public.profiles enable row level security;
alter table public.push_config enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.redirects enable row level security;
alter table public.seo_keywords enable row level security;
alter table public.site_events enable row level security;
alter table public.site_presence enable row level security;
alter table public.site_settings enable row level security;
alter table public.staff_invites enable row level security;
alter table public.treatment_categories enable row level security;
alter table public.treatment_category_translations enable row level security;
alter table public.treatment_doctors enable row level security;
alter table public.treatment_translations enable row level security;
alter table public.treatments enable row level security;
