-- 02 · Functions (RPCs + trigger functions)
-- Before running: replace livrfnjblpjfuezeqpfq (in private.push_call) with the new project's ref,
-- and staff.drburakkavlakoglu.com (in create_staff_user) with your own domain; the same domain must be
-- used in the admin login code (search the project for "@staff.").

-- ── private helpers ─────────────────────────────────────────────

create or replace function private.has_role(roles public.app_role[])
 returns boolean
 language sql
 stable security definer
 set search_path to ''
as $function$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and p.is_active
      and (p.role = any (roles) or (p.role = 'developer' and 'admin' = any (roles)))
  );
$function$;

create or replace function private.push_call(p_body jsonb)
 returns void
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare s text;
begin
  select trigger_secret into s from public.push_config where id = 1;
  perform net.http_post(
    url := 'https://livrfnjblpjfuezeqpfq.supabase.co/functions/v1/push',
    body := p_body,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-push-secret', s),
    timeout_milliseconds := 8000
  );
end $function$;

create or replace function private.chat_on_message()
 returns trigger
 language plpgsql
 security definer
 set search_path to ''
as $function$
begin
  update public.chat_threads set
    last_message_at = new.created_at,
    last_preview = left(new.body, 140),
    unread_staff = case when new.sender = 'visitor' then unread_staff + 1 when new.sender = 'staff' then 0 else unread_staff end,
    status = case when new.sender = 'visitor' then 'open' else status end
  where id = new.thread_id;
  if new.sender = 'visitor' then
    perform private.push_call(jsonb_build_object('type', 'chat', 'thread_id', new.thread_id));
  end if;
  return new;
end $function$;

create or replace function private.guard_profile()
 returns trigger
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare me public.app_role;
begin
  if (select auth.uid()) is null then return new; end if; -- service/SQL maintenance
  select role into me from public.profiles where id = (select auth.uid());
  if coalesce(me::text, '') <> 'developer' then
    if old.role = 'developer' and new.id <> (select auth.uid()) then raise exception 'Bu kullanıcıyı yalnızca web geliştirici değiştirebilir.'; end if;
    if new.role = 'developer' and old.role is distinct from 'developer' then raise exception 'Web geliştirici rolünü yalnızca web geliştirici verebilir.'; end if;
    if old.is_active and not new.is_active then raise exception 'Kullanıcıyı pasife almak yalnızca web geliştiricinin yetkisinde.'; end if;
  end if;
  return new;
end $function$;

create or replace function private.guard_profile_role()
 returns trigger
 language plpgsql
 security definer
 set search_path to ''
as $function$
begin
  if (new.role is distinct from old.role or new.is_active is distinct from old.is_active)
     and coalesce(auth.role(), '') = 'authenticated'
     and not private.has_role(array['admin'::public.app_role]) then
    raise exception 'only admins can change roles';
  end if;
  if new.id = auth.uid() and old.role = 'admin' and (new.role is distinct from 'admin' or new.is_active = false) then
    raise exception 'admins cannot remove their own admin access';
  end if;
  return new;
end $function$;

create or replace function private.notify_new_lead()
 returns trigger
 language plpgsql
 security definer
 set search_path to ''
as $function$
begin
  if coalesce((new.source->>'manual')::boolean, false) = false and coalesce(new.source->>'channel', '') <> 'chat' then
    perform private.push_call(jsonb_build_object('type', 'lead', 'lead_id', new.id));
  end if;
  return new;
end $function$;

create or replace function private.visitor_hash(p_ip text, p_ua text)
 returns text
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare v_day date := (now() at time zone 'Europe/Istanbul')::date; v_salt bytea;
begin
  if p_ip is null or p_ip = '' then return null; end if;
  select salt into v_salt from private.visitor_salts where day = v_day;
  if v_salt is null then
    insert into private.visitor_salts(day, salt) values (v_day, extensions.gen_random_bytes(32))
      on conflict (day) do nothing;
    delete from private.visitor_salts where day < v_day;
    select salt into v_salt from private.visitor_salts where day = v_day;
  end if;
  return left(encode(extensions.digest(v_salt || convert_to(p_ip || '|' || coalesce(p_ua, ''), 'UTF8'), 'sha256'), 'hex'), 16);
end $function$;

-- ── public trigger functions ────────────────────────────────────

create or replace function public.set_updated_at()
 returns trigger
 language plpgsql
 set search_path to ''
as $function$
begin
  new.updated_at = now();
  return new;
end;
$function$;

create or replace function public.handle_new_user()
 returns trigger
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare inv public.staff_invites%rowtype;
begin
  select * into inv from public.staff_invites where email = lower(new.email);
  insert into public.profiles (id, email, full_name, role)
  values (new.id, new.email, coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), inv.full_name, ''), inv.role);
  if found then delete from public.staff_invites where email = lower(new.email); end if;
  return new;
end $function$;

create or replace function public.log_lead_status_change()
 returns trigger
 language plpgsql
 security definer
 set search_path to ''
as $function$
begin
  if new.status is distinct from old.status then
    insert into public.lead_activities (lead_id, author_id, type, body, meta)
    values (new.id, (select auth.uid()), 'status_change', null,
            jsonb_build_object('from', old.status, 'to', new.status));
  end if;
  return new;
end;
$function$;

create or replace function public.protect_profile_role()
 returns trigger
 language plpgsql
 security definer
 set search_path to ''
as $function$
begin
  if (new.role is distinct from old.role or new.is_active is distinct from old.is_active)
     and (select auth.uid()) is not null
     and not private.has_role(array['admin']::public.app_role[]) then
    raise exception 'Only admins can change role or active status';
  end if;
  return new;
end;
$function$;

-- ── staff accounts (username + password, no e-mail needed) ──────

create or replace function public.create_staff_user(p_username text, p_password text, p_full_name text, p_role public.app_role)
 returns uuid
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare uid uuid := gen_random_uuid(); uname text := lower(trim(p_username)); mail text; me public.app_role;
begin
  select role into me from public.profiles where id = (select auth.uid()) and is_active;
  if me is null or me::text not in ('admin', 'developer') then raise exception 'Yetkiniz yok.'; end if;
  if p_role = 'developer' and me::text <> 'developer' then raise exception 'Web geliştirici rolünü yalnızca web geliştirici verebilir.'; end if;
  if uname !~ '^[a-z0-9][a-z0-9._-]{2,29}$' then raise exception 'Kullanıcı adı 3–30 karakter olmalı; küçük harf, rakam, nokta, tire veya alt çizgi içerebilir.'; end if;
  if length(coalesce(p_password, '')) < 8 then raise exception 'Şifre en az 8 karakter olmalı.'; end if;
  if exists (select 1 from public.profiles where lower(username) = uname) then raise exception 'Bu kullanıcı adı kullanılıyor.'; end if;
  mail := uname || '@staff.drburakkavlakoglu.com';
  if exists (select 1 from auth.users where email = mail) then raise exception 'Bu kullanıcı adı kullanılıyor.'; end if;

  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change, email_change_token_current, reauthentication_token)
  values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', mail, extensions.crypt(p_password, extensions.gen_salt('bf')), now(),
          '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('full_name', coalesce(p_full_name, ''), 'username', uname), now(), now(), '', '', '', '', '', '');
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), uid, uid::text, jsonb_build_object('sub', uid::text, 'email', mail, 'email_verified', true), 'email', now(), now(), now());

  update public.profiles set username = uname, role = p_role, full_name = coalesce(nullif(trim(p_full_name), ''), uname), is_active = true where id = uid;
  return uid;
end $function$;

create or replace function public.set_staff_password(p_user uuid, p_password text)
 returns void
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare me public.app_role;
begin
  select role into me from public.profiles where id = (select auth.uid()) and is_active;
  if p_user <> (select auth.uid()) and coalesce(me::text, '') <> 'developer' then raise exception 'Yetkiniz yok.'; end if;
  if length(coalesce(p_password, '')) < 8 then raise exception 'Şifre en az 8 karakter olmalı.'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')), updated_at = now() where id = p_user;
end $function$;

create or replace function public.staff_invite_exists(p_email text)
 returns boolean
 language sql
 stable security definer
 set search_path to ''
as $function$
  select exists (select 1 from public.staff_invites where email = lower(trim(p_email)));
$function$;

-- ── live chat (visitor side, token protected) ───────────────────

create or replace function public.chat_start(p_name text, p_contact text, p_locale text, p_page text, p_country text, p_message text, p_consent boolean)
 returns jsonb
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare
  tok text := encode(extensions.gen_random_bytes(24), 'hex'); tid uuid; recent int; lid uuid;
  loc text := case when p_locale in ('tr','en','de','sq','fr','ru','ar') then p_locale else 'tr' end;
  ph text; pcc text; topic text; cat uuid; msg text := left(trim(coalesce(p_message, '')), 2000);
begin
  if not coalesce(p_consent, false) then raise exception 'consent required'; end if;
  if char_length(msg) < 1 then raise exception 'empty'; end if;
  select count(*) into recent from public.chat_threads where created_at > now() - interval '1 minute';
  if recent > 20 then raise exception 'busy'; end if;
  insert into public.chat_threads (token_hash, name, contact, locale, page, country)
  values (encode(extensions.digest(tok, 'sha256'), 'hex'), nullif(left(trim(p_name), 80), ''), nullif(left(trim(p_contact), 120), ''),
          loc, left(p_page, 300), case when p_country ~ '^[A-Z]{2}$' then p_country end)
  returning id into tid;
  insert into public.chat_messages (thread_id, sender, body) values (tid, 'visitor', msg);

  -- Every chat request also lands in the CRM as a lead (phone number is enough)
  begin
    ph := regexp_replace(coalesce(p_contact, ''), '[^0-9+]', '', 'g');
    if ph like '00%' then ph := '+' || substr(ph, 3); end if;
    if ph !~ '^\+' then
      ph := case loc when 'tr' then '+90' when 'de' then '+49' else null end || regexp_replace(ph, '^0+', '');
    end if;
    if ph ~ '^\+[1-9][0-9]{6,14}$' then
      select c into pcc from (values ('49','DE'),('43','AT'),('41','CH'),('90','TR'),('44','GB'),('31','NL'),('355','AL'),('376','AD'),('374','AM'),('994','AZ'),('375','BY'),('32','BE'),('387','BA'),('359','BG'),('385','HR'),('357','CY'),('420','CZ'),('45','DK'),('372','EE'),('358','FI'),('33','FR'),('995','GE'),('30','GR'),('36','HU'),('354','IS'),('353','IE'),('39','IT'),('383','XK'),('371','LV'),('423','LI'),('370','LT'),('352','LU'),('356','MT'),('373','MD'),('377','MC'),('382','ME'),('389','MK'),('47','NO'),('48','PL'),('351','PT'),('40','RO'),('7','RU'),('378','SM'),('381','RS'),('421','SK'),('386','SI'),('34','ES'),('46','SE'),('380','UA'),('1','US'),('966','SA'),('971','AE'),('974','QA'),('965','KW'),('973','BH'),('968','OM'),('964','IQ'),('98','IR'),('972','IL'),('962','JO'),('961','LB'),('963','SY'),('20','EG'),('212','MA'),('213','DZ'),('216','TN'),('218','LY'),('998','UZ'),('993','TM'),('996','KG'),('992','TJ'),('93','AF'),('91','IN'),('92','PK'),('880','BD'),('86','CN'),('81','JP'),('82','KR'),('62','ID'),('60','MY'),('65','SG'),('66','TH'),('84','VN'),('63','PH'),('61','AU'),('64','NZ'),('52','MX'),('55','BR'),('54','AR'),('56','CL'),('57','CO'),('27','ZA'),('234','NG'),('254','KE')) d(dial, c)
        where ph like '+' || dial || '%' order by length(dial) desc limit 1;
      if pcc is not null then
        topic := (regexp_match(msg, '^(?:Konu|Thema|Topic|Tema): ([^\n]+)'))[1];
        select tc.id into cat from public.treatment_categories tc
          join (values ('obezite cerrahisi','bariatric'),('metabolik cerrahi','metabolic'),('onkolojik cerrahi','oncologic'),('obesity surgery','bariatric'),('metabolic surgery','metabolic'),('surgical oncology','oncologic'),('adipositaschirurgie','bariatric'),('metabolische chirurgie','metabolic'),('onkologische chirurgie','oncologic')) m(n, k)
            on m.k = tc.key where m.n = lower(trim(coalesce(topic, ''))) limit 1;
        insert into public.leads (locale, full_name, phone_country, phone_e164, whatsapp, category_id, details, source, consent_health_data, consent_text_version)
        values (loc::public.locale, coalesce(nullif(left(trim(p_name), 120), ''), 'Canlı destek'), pcc, ph, true, cat,
                jsonb_strip_nulls(jsonb_build_object('treatment_choice', topic, 'residence_country', case when p_country ~ '^[A-Z]{2}$' then p_country end, 'note', msg)),
                jsonb_strip_nulls(jsonb_build_object('channel', 'chat', 'thread_id', tid, 'page', left(p_page, 300), 'form', 'live-chat')),
                true, 'live-chat-consent')
        returning id into lid;
        update public.chat_threads set lead_id = lid where id = tid;
      end if;
    end if;
  exception when others then
    lid := null; -- never block the chat because of the CRM insert
  end;

  return jsonb_build_object('id', tid, 'token', tok);
end $function$;

create or replace function public.chat_fetch(p_thread uuid, p_token text, p_after bigint default 0)
 returns table(id bigint, sender text, body text, created_at timestamp with time zone)
 language plpgsql
 stable security definer
 set search_path to ''
as $function$
begin
  if not exists (select 1 from public.chat_threads t where t.id = p_thread and t.token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex')) then raise exception 'forbidden'; end if;
  return query select m.id, m.sender, m.body, m.created_at from public.chat_messages m where m.thread_id = p_thread and m.id > coalesce(p_after, 0) order by m.id limit 200;
end $function$;

create or replace function public.chat_send(p_thread uuid, p_token text, p_message text)
 returns boolean
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare recent int;
begin
  if not exists (select 1 from public.chat_threads where id = p_thread and token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex')) then raise exception 'forbidden'; end if;
  if char_length(trim(coalesce(p_message, ''))) < 1 then return false; end if;
  select count(*) into recent from public.chat_messages where thread_id = p_thread and sender = 'visitor' and created_at > now() - interval '1 minute';
  if recent >= 10 then raise exception 'slow down'; end if;
  insert into public.chat_messages (thread_id, sender, body) values (p_thread, 'visitor', left(trim(p_message), 2000));
  return true;
end $function$;

-- ── own visitor statistics (no IP stored) ───────────────────────

create or replace function public.log_site_event(p_type text, p_path text, p_locale text, p_label text, p_country text, p_region text, p_city text, p_ip text, p_ua text, p_device text, p_referrer text, p_lat numeric default null::numeric, p_lon numeric default null::numeric, p_channel text default null::text, p_src text default null::text, p_medium text default null::text, p_campaign text default null::text)
 returns void
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare v text := private.visitor_hash(p_ip, p_ua);
  c text := case when p_country ~ '^[A-Z]{2}$' then p_country end;
  dev text := case when p_device in ('mobile','tablet','desktop') then p_device end;
  la numeric := case when p_lat between -90 and 90 then round(p_lat, 1) end;
  lo numeric := case when p_lon between -180 and 180 then round(p_lon, 1) end;
  loc text := case when p_locale in ('tr','en','de','sq','fr','ru','ar') then p_locale end;
  ch text := case when p_channel in ('organic_search','paid_search','organic_social','paid_social','ai','email','display','referral','other_campaign','direct') then p_channel end;
begin
  if p_type not in ('page_view','form_start','form_submit','form_step','whatsapp_click','phone_click','email_click','cta_click','ping') then return; end if;
  if p_type <> 'ping' then
    insert into public.site_events(type, path, locale, label, country, region, city, visitor, device, referrer, lat, lon, channel, src, medium, campaign)
    values (p_type, left(p_path, 200), loc, left(p_label, 80), c, left(p_region, 80), left(p_city, 80), v, dev, left(p_referrer, 120), la, lo,
            ch, case when ch is not null then left(p_src, 120) end, case when ch is not null then left(p_medium, 100) end, case when ch is not null then left(p_campaign, 150) end);
  end if;
  if v is not null then
    insert into public.site_presence(visitor, country, region, city, path, device, locale, lat, lon, first_seen, last_seen)
    values (v, c, left(p_region, 80), left(p_city, 80), left(p_path, 200), dev, loc, la, lo, now(), now())
    on conflict (visitor) do update set last_seen = now(), path = coalesce(excluded.path, site_presence.path),
      country = coalesce(excluded.country, site_presence.country), city = coalesce(excluded.city, site_presence.city),
      region = coalesce(excluded.region, site_presence.region), device = coalesce(excluded.device, site_presence.device),
      lat = coalesce(excluded.lat, site_presence.lat), lon = coalesce(excluded.lon, site_presence.lon);
    if random() < 0.05 then delete from public.site_presence where last_seen < now() - interval '30 minutes'; end if;
  end if;
end $function$;

create or replace function public.site_event_daily(p_days integer default 30)
 returns table(day date, type text, n bigint)
 language sql
 stable
 set search_path to ''
as $function$
  select (e.created_at at time zone 'Europe/Istanbul')::date as day, e.type, count(*)::bigint
  from public.site_events e
  where e.created_at >= now() - make_interval(days => least(greatest(p_days,1),365))
  group by 1,2 order by 1;
$function$;

create or replace function public.site_event_forms(p_days integer default 30)
 returns table(type text, label text, n bigint)
 language sql
 stable
 set search_path to ''
as $function$
  select e.type, coalesce(e.label,'form'), count(*)::bigint from public.site_events e
  where e.type in ('form_start','form_step','form_submit')
    and e.created_at >= now() - make_interval(days => least(greatest(p_days,1),365))
  group by 1,2;
$function$;

create or replace function public.site_event_top(p_days integer default 30, p_type text default 'page_view'::text)
 returns table(path text, n bigint)
 language sql
 stable
 set search_path to ''
as $function$
  select coalesce(e.path,'—'), count(*)::bigint from public.site_events e
  where e.type = p_type and e.created_at >= now() - make_interval(days => least(greatest(p_days,1),365))
  group by 1 order by 2 desc limit 10;
$function$;

create or replace function public.site_stats_daily(p_from timestamp with time zone, p_to timestamp with time zone)
 returns table(day date, type text, n bigint, visitors bigint)
 language sql
 stable
 set search_path to ''
as $function$
  select (e.created_at at time zone 'Europe/Istanbul')::date, e.type, count(*)::bigint, count(distinct e.visitor)::bigint
  from public.site_events e
  where e.created_at >= p_from and e.created_at < p_to and p_to - p_from <= interval '400 days'
  group by 1, 2 order by 1;
$function$;

create or replace function public.site_stats_top(p_from timestamp with time zone, p_to timestamp with time zone, p_dim text, p_type text default 'page_view'::text)
 returns table(k text, k2 text, n bigint, visitors bigint)
 language sql
 stable
 set search_path to ''
as $function$
  select case p_dim when 'path' then coalesce(e.path, '—') when 'country' then coalesce(e.country, '—')
                    when 'city' then coalesce(e.city, '—') when 'device' then coalesce(e.device, '—')
                    when 'referrer' then coalesce(e.referrer, 'Doğrudan')
                    when 'channel' then e.channel when 'source' then coalesce(e.src, 'direct')
                    when 'campaign' then e.campaign else '—' end,
         case when p_dim = 'city' then e.country when p_dim = 'source' then e.medium when p_dim = 'campaign' then e.src end,
         count(*)::bigint, count(distinct e.visitor)::bigint
  from public.site_events e
  where e.type = p_type and e.created_at >= p_from and e.created_at < p_to and p_to - p_from <= interval '400 days'
    and (p_dim not in ('channel','source','campaign') or e.channel is not null)
    and (p_dim <> 'campaign' or e.campaign is not null)
  group by 1, 2 order by 3 desc limit case when p_dim = 'channel' then 20 else 10 end;
$function$;

create or replace function public.site_stats_totals(p_from timestamp with time zone, p_to timestamp with time zone)
 returns table(visitors bigint, views bigint)
 language sql
 stable
 set search_path to ''
as $function$
  select count(distinct (e.visitor, (e.created_at at time zone 'Europe/Istanbul')::date))::bigint, count(*) filter (where e.type = 'page_view')::bigint
  from public.site_events e where e.created_at >= p_from and e.created_at < p_to and p_to - p_from <= interval '400 days';
$function$;
