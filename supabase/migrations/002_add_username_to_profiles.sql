-- Add username column to profiles
alter table public.profiles 
add column username text unique;

-- Update handle_new_user function to include username
create or replace function public.handle_new_user()
returns trigger as $$
begin
  -- Create profile
  insert into public.profiles (id, email, name, role, username)
  values (
    new.id, 
    new.email, 
    new.raw_user_meta_data->>'full_name', 
    new.raw_user_meta_data->>'role',
    new.raw_user_meta_data->>'username' -- Assuming username is passed in metadata, or we can default to email prefix
  );
  
  -- Auto-confirm email
  update auth.users set email_confirmed_at = now() where id = new.id;
  
  return new;
end;
$$ language plpgsql security definer;
