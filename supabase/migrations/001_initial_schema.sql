-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create profiles table (extends auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text,
  role text check (role in ('dealer', 'creator')),
  name text,
  bio text,
  phone text,
  whatsapp text,
  image text,
  rating numeric,
  delivered_count integer,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on profiles
alter table public.profiles enable row level security;

-- Profiles Policies
create policy "Public profiles are viewable by everyone"
  on public.profiles for select
  using ( true );

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update their own profile"
  on public.profiles for update
  using ( auth.uid() = id );

-- Create cars table
create table public.cars (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  price text not null,
  image text not null,
  tagline text,
  category text,
  specs jsonb, -- Array of {label, value}
  features text[],
  gallery text[],
  description text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  user_id uuid references public.profiles(id) -- Optional: link to dealer who added it
);

-- Enable RLS on cars
alter table public.cars enable row level security;

-- Cars Policies
create policy "Cars are viewable by everyone"
  on public.cars for select
  using ( true );

create policy "Dealers can insert cars"
  on public.cars for insert
  with check ( 
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.role = 'dealer'
    )
  );

create policy "Dealers can update cars"
  on public.cars for update
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.role = 'dealer'
    )
  );

create policy "Dealers can delete cars"
  on public.cars for delete
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.role = 'dealer'
    )
  );

-- Create appointments table
create table public.appointments (
  id uuid default uuid_generate_v4() primary key,
  model text,
  name text not null,
  phone text not null,
  status text default 'new',
  form_name text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  user_id uuid references auth.users(id) -- Optional: if logged in user books
);

-- Enable RLS on appointments
alter table public.appointments enable row level security;

-- Appointments Policies
create policy "Anyone can create an appointment"
  on public.appointments for insert
  with check ( true );

create policy "Dealers can view appointments"
  on public.appointments for select
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.role = 'dealer'
    )
  );

create policy "Dealers can update appointments"
  on public.appointments for update
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.role = 'dealer'
    )
  );

-- Create creator_portfolios table (stores extra creator settings)
create table public.creator_portfolios (
  id uuid references public.profiles(id) on delete cascade not null primary key,
  rate_card jsonb, -- { enabled, fileUrl, title, subtitle }
  showreel text,
  socials jsonb, -- Array of social objects
  resources jsonb, -- Array of resource objects
  theme jsonb, -- Theme settings
  chatbot_settings jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on creator_portfolios
alter table public.creator_portfolios enable row level security;

-- Creator Portfolios Policies
create policy "Portfolios are viewable by everyone"
  on public.creator_portfolios for select
  using ( true );

create policy "Creators can insert their own portfolio"
  on public.creator_portfolios for insert
  with check ( auth.uid() = id );

create policy "Creators can update their own portfolio"
  on public.creator_portfolios for update
  using ( auth.uid() = id );

-- Function to handle new user signup (automatically create profile)
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, name, role)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'role');
  return new;
end;
$$ language plpgsql security definer;

-- Trigger for new user signup
create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
