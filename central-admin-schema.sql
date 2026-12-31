-- Run in Supabase SQL Editor. Existing admin_users is reused.
create table if not exists public.website_media(
 id uuid primary key default gen_random_uuid(), title text not null, description text,
 category text not null, storage_path text not null unique, section text not null,
 display_order integer not null default 0, is_published boolean not null default false,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table if not exists public.website_videos(
 id uuid primary key default gen_random_uuid(), title text not null, url text not null,
 platform text not null check(platform in ('YouTube','Instagram Reel','Instagram Post')),
 caption text, category text, display_order integer not null default 0,
 is_published boolean not null default false, created_at timestamptz not null default now(),
 updated_at timestamptz not null default now());
create table if not exists public.website_content(
 content_key text primary key, section text not null, content_value text not null,
 is_published boolean not null default false, created_at timestamptz not null default now(),
 updated_at timestamptz not null default now());
create table if not exists public.website_settings(
 setting_key text primary key, setting_value text not null,
 updated_at timestamptz not null default now());
alter table public.website_media enable row level security;
alter table public.website_videos enable row level security;
alter table public.website_content enable row level security;
alter table public.website_settings enable row level security;
create or replace function public.is_rawwayfit_admin() returns boolean language sql stable security definer set search_path='' as $$select exists(select 1 from public.admin_users where user_id=auth.uid())$$;
drop policy if exists "Public reads published media" on public.website_media;create policy "Public reads published media" on public.website_media for select to anon,authenticated using(is_published);
drop policy if exists "Admins manage media" on public.website_media;create policy "Admins manage media" on public.website_media for all to authenticated using(public.is_rawwayfit_admin()) with check(public.is_rawwayfit_admin());
drop policy if exists "Public reads published videos" on public.website_videos;create policy "Public reads published videos" on public.website_videos for select to anon,authenticated using(is_published);
drop policy if exists "Admins manage videos" on public.website_videos;create policy "Admins manage videos" on public.website_videos for all to authenticated using(public.is_rawwayfit_admin()) with check(public.is_rawwayfit_admin());
drop policy if exists "Public reads published content" on public.website_content;create policy "Public reads published content" on public.website_content for select to anon,authenticated using(is_published);
drop policy if exists "Admins manage content" on public.website_content;create policy "Admins manage content" on public.website_content for all to authenticated using(public.is_rawwayfit_admin()) with check(public.is_rawwayfit_admin());
drop policy if exists "Public reads settings" on public.website_settings;create policy "Public reads settings" on public.website_settings for select to anon,authenticated using(true);
drop policy if exists "Admins manage settings" on public.website_settings;create policy "Admins manage settings" on public.website_settings for all to authenticated using(public.is_rawwayfit_admin()) with check(public.is_rawwayfit_admin());
grant select on public.website_media,public.website_videos,public.website_content,public.website_settings to anon,authenticated;
grant all on public.website_media,public.website_videos,public.website_content,public.website_settings to authenticated;
-- Allow central administrators to use the existing trainer dashboard and client records.
drop policy if exists "Approved trainers can view assessments" on public.client_assessments;
create policy "Approved trainers can view assessments" on public.client_assessments for select to authenticated using(public.is_rawwayfit_admin() or exists(select 1 from public.trainer_users tu where tu.user_id=auth.uid()));
drop policy if exists "Approved trainers can update assessments" on public.client_assessments;
create policy "Approved trainers can update assessments" on public.client_assessments for update to authenticated using(public.is_rawwayfit_admin() or exists(select 1 from public.trainer_users tu where tu.user_id=auth.uid())) with check(public.is_rawwayfit_admin() or exists(select 1 from public.trainer_users tu where tu.user_id=auth.uid()));
drop policy if exists "Approved trainers can delete assessments" on public.client_assessments;
create policy "Approved trainers can delete assessments" on public.client_assessments for delete to authenticated using(public.is_rawwayfit_admin() or exists(select 1 from public.trainer_users tu where tu.user_id=auth.uid()));
-- Storage: create public bucket rawwayfit-media in Supabase Storage.
-- Policies: anon/authenticated SELECT bucket objects; authenticated admin INSERT/UPDATE/DELETE only via is_rawwayfit_admin().
insert into storage.buckets(id,name,public) values('rawwayfit-media','rawwayfit-media',true) on conflict(id) do update set public=true;
drop policy if exists "Public read rawwayfit media" on storage.objects;
create policy "Public read rawwayfit media" on storage.objects for select to anon,authenticated using(bucket_id='rawwayfit-media');
drop policy if exists "Admins upload rawwayfit media" on storage.objects;
create policy "Admins upload rawwayfit media" on storage.objects for insert to authenticated with check(bucket_id='rawwayfit-media' and public.is_rawwayfit_admin());
drop policy if exists "Admins update rawwayfit media" on storage.objects;
create policy "Admins update rawwayfit media" on storage.objects for update to authenticated using(bucket_id='rawwayfit-media' and public.is_rawwayfit_admin()) with check(bucket_id='rawwayfit-media' and public.is_rawwayfit_admin());
drop policy if exists "Admins delete rawwayfit media" on storage.objects;
create policy "Admins delete rawwayfit media" on storage.objects for delete to authenticated using(bucket_id='rawwayfit-media' and public.is_rawwayfit_admin());
