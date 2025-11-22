-- NHM Fund Monitor - Admin Panel Complete Setup
-- Copy and paste this entire file into Supabase SQL Editor and click RUN

-- ============================================================
-- STEP 1: Create Profiles Table (if not exists)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'viewer',
  status TEXT DEFAULT 'active',
  district_id UUID,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- STEP 2: Create RLS Policies for Profiles Table
-- ============================================================
-- Drop existing policies if any
DROP POLICY IF EXISTS "Users can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;

-- Policy 1: Anyone can view profiles
CREATE POLICY "Users can view all profiles" 
ON public.profiles 
FOR SELECT 
USING (true);

-- Policy 2: Users can update their own profile
CREATE POLICY "Users can update own profile" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() = id);

-- Policy 3: Users can insert their own profile
CREATE POLICY "Users can insert own profile" 
ON public.profiles 
FOR INSERT 
WITH CHECK (auth.uid() = id);

-- ============================================================
-- STEP 3: Create Districts Table (if not exists)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.districts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  state TEXT,
  population INTEGER,
  code TEXT,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.districts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view districts" ON public.districts;
CREATE POLICY "Anyone can view districts" 
ON public.districts 
FOR SELECT 
USING (true);

-- ============================================================
-- STEP 4: Create Projects Table (if not exists)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  district_id UUID REFERENCES public.districts(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'planned',
  start_date DATE,
  end_date DATE,
  allocated_budget DECIMAL(15, 2) DEFAULT 0,
  spent_amount DECIMAL(15, 2) DEFAULT 0,
  physical_progress DECIMAL(5, 2) DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view projects" ON public.projects;
CREATE POLICY "Anyone can view projects" 
ON public.projects 
FOR SELECT 
USING (true);

-- ============================================================
-- STEP 5: Create Indexes for Performance
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_districts_name ON public.districts(name);
CREATE INDEX IF NOT EXISTS idx_projects_district ON public.projects(district_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON public.projects(status);

-- ============================================================
-- STEP 6: Create Admin User (MODIFY THESE CREDENTIALS!)
-- ============================================================
-- Create the admin user in auth.users table
INSERT INTO auth.users (
  id,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at
) VALUES (
  gen_random_uuid(),
  'admin@nhm.local',
  crypt('AdminPassword123!', gen_salt('bf')),
  NOW(),
  '{"provider":"email","providers":["email"]}',
  '{"name":"System Admin"}',
  NOW(),
  NOW()
)
ON CONFLICT (email) DO NOTHING;

-- Create corresponding profile with admin role
INSERT INTO public.profiles (id, email, name, role, status)
SELECT 
  au.id,
  au.email,
  'System Admin',
  'admin',
  'active'
FROM auth.users au
WHERE au.email = 'admin@nhm.local'
AND NOT EXISTS (
  SELECT 1 FROM public.profiles p WHERE p.id = au.id
);

-- ============================================================
-- STEP 7: Verify Admin User Created
-- ============================================================
-- Run this query to verify the admin user was created
SELECT 
  p.id,
  p.email,
  p.name,
  p.role,
  p.status,
  au.email_confirmed_at,
  au.created_at as account_created_at
FROM public.profiles p
JOIN auth.users au ON p.id = au.id
WHERE p.email = 'admin@nhm.local';

-- ============================================================
-- STEP 8: Add Sample Districts (Optional)
-- ============================================================
INSERT INTO public.districts (name, state, population, code) VALUES
('Rajkot', 'Gujarat', 3704665, 'RJT'),
('Ahmedabad', 'Gujarat', 8450570, 'AHM'),
('Surat', 'Gujarat', 6081000, 'SRT'),
('Vadodara', 'Gujarat', 4168797, 'VAD'),
('Junagadh', 'Gujarat', 2032989, 'JNG')
ON CONFLICT (name) DO NOTHING;

-- ============================================================
-- STEP 9: Add Sample Projects (Optional)
-- ============================================================
INSERT INTO public.projects (name, description, district_id, status, allocated_budget, spent_amount, physical_progress)
SELECT
  'PHC Rajkot Main Construction',
  'Primary Health Center construction in Rajkot',
  (SELECT id FROM public.districts WHERE name = 'Rajkot' LIMIT 1),
  'ongoing',
  5000000,
  2500000,
  50
WHERE NOT EXISTS (SELECT 1 FROM public.projects WHERE name = 'PHC Rajkot Main Construction');

-- ============================================================
-- FINAL VERIFICATION
-- ============================================================
-- Check all required tables exist
SELECT 
  'profiles' as table_name,
  COUNT(*) as record_count
FROM public.profiles
UNION ALL
SELECT 
  'districts',
  COUNT(*)
FROM public.districts
UNION ALL
SELECT 
  'projects',
  COUNT(*)
FROM public.projects;

-- ============================================================
-- ADMIN LOGIN CREDENTIALS
-- ============================================================
-- Email: admin@nhm.local
-- Password: AdminPassword123!
--
-- ⚠️ IMPORTANT: Change these credentials in production!
-- ⚠️ Go to /admin and login to verify admin access works
-- ============================================================
