alter table public.app_sessions add column if not exists device_label text;
alter table public.app_sessions add column if not exists user_agent text;
alter table public.app_sessions add column if not exists ip_hash text;
