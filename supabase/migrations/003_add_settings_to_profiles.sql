-- Add settings columns to profiles
alter table public.profiles 
add column if not exists resources jsonb default '[]'::jsonb,
add column if not exists socials jsonb default '[]'::jsonb,
add column if not exists theme jsonb default '{}'::jsonb;
