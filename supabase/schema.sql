-- JSA Supabase backend. Run in the Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.jsa_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create or replace function public.is_jsa_admin()
returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.jsa_admins where user_id=(select auth.uid())); $$;
revoke all on function public.is_jsa_admin() from public;
grant execute on function public.is_jsa_admin() to anon, authenticated;

create table if not exists public.campus_news (
 id uuid primary key default gen_random_uuid(),
 title text not null check(length(trim(title)) between 1 and 180),
 media_type text not null default 'image' check(media_type in ('image','pdf','video')),
 media_url text not null, pdf_label text, short_text text not null default '',
 more_text text not null default '', pinned boolean not null default false,
 expires_at timestamptz, created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.student_businesses (
 id uuid primary key default gen_random_uuid(),
 name text not null check(length(trim(name)) between 1 and 140),
 badge text not null default '', data_title text not null default '',
 image_url text not null default '', description text not null default '',
 phone_display text not null default '', whatsapp_number text not null default '',
 expires_at timestamptz, created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.student_aid_requests (
 id uuid primary key default gen_random_uuid(),
 status text not null default 'pending' check(status in ('pending','approved','rejected')),
 submitted_at timestamptz not null default now(), student_name text not null,
 reg_number text not null, student_phone text not null,
 repayment_plan text not null check(repayment_plan in ('Weekly (Within 1 Month)','Monthly (Within 1 Month)')),
 textbook_title text not null, textbook_price numeric(12,2) not null check(textbook_price>=500),
 installment_total numeric(12,2) generated always as (textbook_price+1000) stored,
 collateral_item text not null, collateral_details text not null,
 guarantor_name text not null, guarantor_lodge text not null, guarantor_phone text not null,
 id_document_path text not null, textbook_photo_path text not null,
 reviewed_at timestamptz, reviewed_by uuid references auth.users(id) on delete set null
);
create index if not exists campus_news_created_at_idx on public.campus_news(created_at desc);
create index if not exists student_businesses_created_at_idx on public.student_businesses(created_at desc);
create index if not exists student_aid_submitted_at_idx on public.student_aid_requests(submitted_at desc);

alter table public.jsa_admins enable row level security;
alter table public.campus_news enable row level security;
alter table public.student_businesses enable row level security;
alter table public.student_aid_requests enable row level security;

drop policy if exists "Public can read active campus news" on public.campus_news;
create policy "Public can read active campus news" on public.campus_news for select to anon,authenticated
using(expires_at is null or expires_at>now());
drop policy if exists "Admins can manage campus news" on public.campus_news;
create policy "Admins can manage campus news" on public.campus_news for all to authenticated
using(public.is_jsa_admin()) with check(public.is_jsa_admin());

drop policy if exists "Public can read active businesses" on public.student_businesses;
create policy "Public can read active businesses" on public.student_businesses for select to anon,authenticated
using(expires_at is null or expires_at>now());
drop policy if exists "Admins can manage businesses" on public.student_businesses;
create policy "Admins can manage businesses" on public.student_businesses for all to authenticated
using(public.is_jsa_admin()) with check(public.is_jsa_admin());

drop policy if exists "Anyone can submit a pending aid request" on public.student_aid_requests;
create policy "Anyone can submit a pending aid request" on public.student_aid_requests for insert to anon,authenticated
with check(status='pending');
drop policy if exists "Admins can review aid requests" on public.student_aid_requests;
create policy "Admins can review aid requests" on public.student_aid_requests for select to authenticated
using(public.is_jsa_admin());
drop policy if exists "Admins can update aid requests" on public.student_aid_requests;
create policy "Admins can update aid requests" on public.student_aid_requests for update to authenticated
using(public.is_jsa_admin()) with check(public.is_jsa_admin());
drop policy if exists "Admins can delete aid requests" on public.student_aid_requests;
create policy "Admins can delete aid requests" on public.student_aid_requests for delete to authenticated
using(public.is_jsa_admin());

-- SQL privileges complement RLS; RLS remains the row-level authorization boundary.
grant select on public.campus_news, public.student_businesses to anon, authenticated;
grant insert, update, delete on public.campus_news, public.student_businesses to authenticated;
grant insert on public.student_aid_requests to anon, authenticated;
grant select, update, delete on public.student_aid_requests to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('jsa-public-media','jsa-public-media',true,26214400,
array['image/jpeg','image/png','image/webp','image/gif','application/pdf','video/mp4','video/webm'])
on conflict(id) do update set public=excluded.public,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('jsa-aid-documents','jsa-aid-documents',false,10485760,
array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict(id) do update set public=excluded.public,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "Public can view public JSA media" on storage.objects;
create policy "Public can view public JSA media" on storage.objects for select to anon,authenticated using(bucket_id='jsa-public-media');
drop policy if exists "Admins can upload public JSA media" on storage.objects;
create policy "Admins can upload public JSA media" on storage.objects for insert to authenticated
with check(bucket_id='jsa-public-media' and public.is_jsa_admin());
drop policy if exists "Admins can update public JSA media" on storage.objects;
create policy "Admins can update public JSA media" on storage.objects for update to authenticated
using(bucket_id='jsa-public-media' and public.is_jsa_admin()) with check(bucket_id='jsa-public-media' and public.is_jsa_admin());
drop policy if exists "Admins can delete public JSA media" on storage.objects;
create policy "Admins can delete public JSA media" on storage.objects for delete to authenticated
using(bucket_id='jsa-public-media' and public.is_jsa_admin());
drop policy if exists "Visitors can upload aid evidence" on storage.objects;
create policy "Visitors can upload aid evidence" on storage.objects for insert to anon,authenticated
with check(bucket_id='jsa-aid-documents' and (storage.foldername(name))[1]='aid-requests' and array_length(storage.foldername(name),1)=2);
drop policy if exists "Admins can read aid evidence" on storage.objects;
create policy "Admins can read aid evidence" on storage.objects for select to authenticated
using(bucket_id='jsa-aid-documents' and public.is_jsa_admin());
drop policy if exists "Admins can delete aid evidence" on storage.objects;
create policy "Admins can delete aid evidence" on storage.objects for delete to authenticated
using(bucket_id='jsa-aid-documents' and public.is_jsa_admin());

insert into public.campus_news(title,media_type,media_url,pdf_label,short_text,more_text)
select 'UNN Re-beautification on its Main Gate','image','Campus News/Main-gate.jpg',null,
'The University of Nigeria Nsukka has officially','Renovated its first gate in the 2026/2027 session.'
where not exists(select 1 from public.campus_news);
insert into public.campus_news(title,media_type,media_url,pdf_label,short_text,more_text)
select 'UNN releases its 2026/2027 Admission List','pdf','Campus News/2026.2027-Primary-Admission-list-for-upload.pdf',
'2026/2027 Primary Admission List (PDF)','The University of Nigeria Nsukka has officially','Released the admission list for 2026/2027.'
where not exists(select 1 from public.campus_news where title='UNN releases its 2026/2027 Admission List');
insert into public.student_businesses(name,badge,data_title,image_url,description,phone_display,whatsapp_number)
select 'Justice Ad Graphix','Design & Branding','Computer Designs Graphics Design','Student Business/Justice Ad logo.jpg',
'Your sure plug for professional graphic design, logo branding, packaging labels, and flyers.','+234 906 889 0217','2349068890217'
where not exists(select 1 from public.student_businesses);
insert into public.student_businesses(name,badge,data_title,image_url,description,phone_display,whatsapp_number)
select 'Elysian Apparel','Fashion & Style','Cloth fashion hoodies','Student Business/fashion designa.jpg',
'Quality thrift items, custom hoodies, student-friendly sneakers, and casual streetwear.','+234 903 555 1234','2349035551234'
where not exists(select 1 from public.student_businesses where name='Elysian Apparel');
