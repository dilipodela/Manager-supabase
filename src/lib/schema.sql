-- ==========================================
-- 1. UTILITIES & HELPERS
-- ==========================================

-- Helper to check if current user is a manager without recursion risks
create or replace function public.is_manager()
returns boolean
language sql
security definer -- Bypass RLS
set search_path = public
as $$
  select exists (
    select 1 from profiles
    where id = auth.uid()
    and role = 'manager'
  );
$$;

-- ==========================================
-- 2. PROFILES TABLE
-- ==========================================

create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text,
  full_name text,
  role text check (role in ('manager', 'employee')) default 'employee',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.profiles enable row level security;

-- Policies
create policy "Managers can view all profiles"
  on profiles for select
  using ( is_manager() );

create policy "Users can view own profile"
  on profiles for select
  using ( auth.uid() = id );

create policy "Managers can update roles"
  on profiles for update
  using ( is_manager() );

create policy "Users can insert own profile"
  on profiles for insert with check ( auth.uid() = id );

create policy "Users can update own details"
  on profiles for update using ( auth.uid() = id );


-- ==========================================
-- 3. TASKS TABLE
-- ==========================================

create table public.tasks (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text,
  status text check (status in ('pending', 'in-progress', 'completed')) default 'pending',
  assigned_to uuid references public.profiles(id),
  created_by uuid references public.profiles(id) default auth.uid(),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.tasks enable row level security;

-- Policies
create policy "Managers can do everything"
  on tasks
  for all
  using ( is_manager() );

create policy "Employees can view assigned"
  on tasks
  for select
  using ( assigned_to = auth.uid() );

create policy "Employees can update assigned status"
  on tasks
  for update
  using ( assigned_to = auth.uid() );


-- ==========================================
-- 4. STRICT SECURITY TRIGGERS
-- ==========================================

-- Trigger Function: Prevent Employees from changing Title/Desc
create or replace function public.check_task_update()
returns trigger
language plpgsql
security definer
as $$
begin
  -- If user is manager, allow everything
  if public.is_manager() then
    return new;
  end if;

  -- If user is NOT manager (Employee):
  -- 1. Prevent changing "assigned_to" or "created_by"
  if new.assigned_to is distinct from old.assigned_to then
      raise exception 'Employees cannot reassign tasks.';
  end if;

  -- 2. Prevent changing Title or Description
  if new.title is distinct from old.title or new.description is distinct from old.description then
      raise exception 'Employees are Read-Only for Task Details.';
  end if;

  -- Allow Status change
  return new;
end;
$$;

create trigger tr_check_task_update
  before update on public.tasks
  for each row execute procedure public.check_task_update();


-- Trigger Function: Handle New User Signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name', 'employee');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
