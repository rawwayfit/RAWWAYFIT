-- STAGE 4 - WEBSITE CONTENT MANAGEMENT
-- Prepared only. Do not execute until approved.

alter table public.website_videos
  add column if not exists video_url text,
  add column if not exists description text;

alter table public.website_videos
  alter column display_order drop not null;

update public.website_videos
set video_url = coalesce(video_url, url),
    description = coalesce(description, caption)
where video_url is null or description is null;

with duplicates as (
  select id,
         row_number() over (partition by display_order order by created_at, id) as duplicate_number
  from public.website_videos
  where display_order in (1, 2, 3)
)
update public.website_videos v
set display_order = null
from duplicates d
where v.id = d.id
  and d.duplicate_number > 1;

create unique index if not exists website_videos_unique_assigned_order
  on public.website_videos(display_order)
  where display_order in (1, 2, 3);

create or replace function public.assign_testimonial_video_order(
  p_video_id uuid,
  p_display_order integer
) returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_rawwayfit_admin() then
    raise exception 'Unauthorized';
  end if;

  if p_display_order is not null and p_display_order not in (1, 2, 3) then
    raise exception 'Display order must be 1, 2 or 3';
  end if;

  perform pg_advisory_xact_lock(hashtext('rawwayfit-testimonial-video-order'));

  if p_display_order is not null then
    update public.website_videos
    set display_order = null,
        updated_at = now()
    where display_order = p_display_order
      and id <> p_video_id;
  end if;

  update public.website_videos
  set display_order = p_display_order,
      updated_at = now()
  where id = p_video_id;
end;
$$;

revoke all on function public.assign_testimonial_video_order(uuid, integer) from public;
grant execute on function public.assign_testimonial_video_order(uuid, integer) to authenticated;

insert into public.website_media
  (title, description, category, storage_path, section, display_order, is_published)
values
  ('Hero Photo', 'Existing website hero photo', 'hero', 'https://wwsiwomvwfqrjufgyfgp.supabase.co/storage/v1/object/public/images/hero-photo/hero-01.png', 'hero', 0, true),
  ('Trainer Photo', 'Existing trainer profile photo', 'trainer', 'https://wwsiwomvwfqrjufgyfgp.supabase.co/storage/v1/object/public/images/about-img/about.jpg', 'trainer', 0, true),
  ('Certified Personal Trainer', 'Existing certification photo', 'certifications', 'https://wwsiwomvwfqrjufgyfgp.supabase.co/storage/v1/object/public/images/certification-img/CF_01.png', 'certifications', 1, true),
  ('Certified Nutrition Coach', 'Existing certification photo', 'certifications', 'https://wwsiwomvwfqrjufgyfgp.supabase.co/storage/v1/object/public/images/certification-img/CF_03.png', 'certifications', 2, true),
  ('CPR AED Certificate', 'Existing certification photo', 'certifications', 'https://wwsiwomvwfqrjufgyfgp.supabase.co/storage/v1/object/public/images/certification-img/CF_02.png', 'certifications', 3, true),
  ('Main Logo', 'Existing website logo', 'main-logo', 'https://wwsiwomvwfqrjufgyfgp.supabase.co/storage/v1/object/public/images/logo-img/main_logo.png', 'main-logo', 0, true),
  ('Favicon', 'Existing browser tab icon', 'favicon', 'https://wwsiwomvwfqrjufgyfgp.supabase.co/storage/v1/object/public/images/favicon-img/favicon-03.png', 'favicon', 0, true),
  ('Trainer Journey 1', 'Existing journey photo', 'trainer-journey', 'https://wwsiwomvwfqrjufgyfgp.supabase.co/storage/v1/object/public/images/journey-img/rakesh-before-1.jpeg', 'trainer-journey', 1, true),
  ('Trainer Journey 2', 'Existing journey photo', 'trainer-journey', 'https://wwsiwomvwfqrjufgyfgp.supabase.co/storage/v1/object/public/images/journey-img/rakesh-after-1.jpeg', 'trainer-journey', 2, true),
  ('Trainer Journey 3', 'Existing journey photo', 'trainer-journey', 'https://wwsiwomvwfqrjufgyfgp.supabase.co/storage/v1/object/public/images/journey-img/rakesh-before-2.jpeg', 'trainer-journey', 3, true),
  ('Trainer Journey 4', 'Existing journey photo', 'trainer-journey', 'https://wwsiwomvwfqrjufgyfgp.supabase.co/storage/v1/object/public/images/journey-img/rakesh-after-2.jpeg', 'trainer-journey', 4, true),
  ('Trainer Journey 5', 'Existing journey photo', 'trainer-journey', 'https://wwsiwomvwfqrjufgyfgp.supabase.co/storage/v1/object/public/images/journey-img/rakesh-before-3.jpeg', 'trainer-journey', 5, true),
  ('Trainer Journey 6', 'Existing journey photo', 'trainer-journey', 'https://wwsiwomvwfqrjufgyfgp.supabase.co/storage/v1/object/public/images/journey-img/rakesh-after-3.jpg', 'trainer-journey', 6, true),
  ('Trainer Journey 7', 'Existing journey photo', 'trainer-journey', 'https://wwsiwomvwfqrjufgyfgp.supabase.co/storage/v1/object/public/images/journey-img/rakesh-before-4.jpeg', 'trainer-journey', 7, true)
on conflict (storage_path) do update
set title = excluded.title,
    description = excluded.description,
    category = excluded.category,
    section = excluded.section,
    display_order = excluded.display_order,
    is_published = public.website_media.is_published;

create or replace function public.publish_website_media_active(
  p_category text,
  p_media_id uuid
) returns void
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  if p_category is null then
    raise exception 'p_category must not be null';
  end if;

  if p_media_id is null then
    raise exception 'p_media_id must not be null';
  end if;

  if not public.is_rawwayfit_admin() then
    raise exception 'Unauthorized';
  end if;

  if p_category not in ('main-logo', 'favicon', 'hero', 'trainer') then
    raise exception 'Category does not support a single active image';
  end if;

  perform pg_advisory_xact_lock(hashtext('rawwayfit-single-media-' || p_category));

  update public.website_media
  set is_published = false,
      updated_at = now()
  where category = p_category
    and id <> p_media_id;

  update public.website_media
  set is_published = true,
      updated_at = now()
  where id = p_media_id
    and category = p_category;

  if not found then
    raise exception 'Media record not found in the requested category';
  end if;
end;
$$;

revoke all on function public.publish_website_media_active(text, uuid) from public;
grant execute on function public.publish_website_media_active(text, uuid) to authenticated;
