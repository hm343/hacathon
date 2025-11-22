# 🗄️ Supabase Database Setup Guide

## Problem: 400 Bad Request Error

The error `POST https://ovbnlduiswveubknpozt.supabase.co/rest/v1/projects 400 (Bad Request)` occurs because:

1. **Tables don't exist** in the Supabase database
2. **Missing required fields** when inserting data
3. **Foreign key constraints** not satisfied

---

## ✅ Solution: Execute the Migrations

### Option A: Using Supabase CLI (Recommended)

#### Step 1: Install Supabase CLI
```bash
npm install -g supabase
```

#### Step 2: Link Your Project
```bash
cd c:\Users\hm901\Desktop\gujarat-health-watch-main
supabase login
supabase link --project-ref ovbnlduiswveubknpozt
```

#### Step 3: Push Migrations
```bash
supabase db push
```

This will execute all migration files in `supabase/migrations/` directory in order.

---

### Option B: Using Supabase Web Console (Manual)

#### Step 1: Open SQL Editor

1. Go to [Supabase Dashboard](https://app.supabase.com/)
2. Select your project `ovbnlduiswveubknpozt`
3. Click **SQL Editor** on the left sidebar

#### Step 2: Create Tables

Copy and paste this SQL into the SQL Editor and click **Run**:

```sql
-- Create simplified tables for development

-- 1. Districts table
CREATE TABLE IF NOT EXISTS public.districts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  state TEXT,
  population INTEGER,
  code TEXT,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Projects table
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

-- Enable RLS
ALTER TABLE public.districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Districts
CREATE POLICY "Anyone can view districts" ON public.districts 
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage districts" ON public.districts 
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- RLS Policies for Projects
CREATE POLICY "Anyone can view projects" ON public.projects 
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage projects" ON public.projects 
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create Indexes
CREATE INDEX IF NOT EXISTS idx_districts_name ON public.districts(name);
CREATE INDEX IF NOT EXISTS idx_projects_district_id ON public.projects(district_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON public.projects(status);
```

#### Step 3: Verify Tables Created

Run this query to verify:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;
```

You should see:
- `districts`
- `projects`
- `profiles` (already created)

---

## 🔍 Debugging the 400 Error

### Check 1: Verify Tables Exist

```sql
-- Run in Supabase SQL Editor
SELECT * FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('projects', 'districts', 'profiles');
```

### Check 2: View Table Structure

```sql
-- View projects table structure
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'projects'
ORDER BY ordinal_position;
```

### Check 3: Check RLS Policies

```sql
-- View policies on projects table
SELECT * FROM pg_policies 
WHERE tablename = 'projects';
```

### Check 4: Test Insert

```sql
-- Try inserting a test project
INSERT INTO public.projects (name, status)
VALUES ('Test Project', 'planned')
RETURNING id, name, status, created_at;
```

If this succeeds, your table is working correctly!

---

## 🚀 Complete Database Setup (All Tables)

If you want the full complex schema with all features (Mission Control widgets, anomaly detection, etc.), run this:

```sql
-- Create user roles enum
DO $$ BEGIN
    CREATE TYPE public.user_role AS ENUM ('admin', 'auditor', 'viewer', 'editor');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- Create project status enum
DO $$ BEGIN
    CREATE TYPE public.project_status AS ENUM ('planned', 'ongoing', 'completed', 'delayed', 'suspended');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- 1. Districts
CREATE TABLE IF NOT EXISTS public.districts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  state TEXT,
  population INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Schemes
CREATE TABLE IF NOT EXISTS public.schemes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  financial_year TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Facilities
CREATE TABLE IF NOT EXISTS public.facilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  district_id UUID NOT NULL REFERENCES public.districts(id),
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Projects
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  scheme_id UUID REFERENCES public.schemes(id) ON DELETE SET NULL,
  facility_id UUID REFERENCES public.facilities(id) ON DELETE SET NULL,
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

-- 5. Fund Allocations (for Mission Control widgets)
CREATE TABLE IF NOT EXISTS public.allocations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  amount DECIMAL(15, 2) NOT NULL,
  financial_year TEXT,
  allocation_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Expenditures (for Mission Control widgets)
CREATE TABLE IF NOT EXISTS public.expenditures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  amount DECIMAL(15, 2) NOT NULL,
  expense_date DATE DEFAULT CURRENT_DATE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. Milestones
CREATE TABLE IF NOT EXISTS public.milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  target_date DATE,
  completion_percentage DECIMAL(5, 2) DEFAULT 0,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. Field Evidence (for Field Vision widget)
CREATE TABLE IF NOT EXISTS public.field_evidence (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  photo_url TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  timestamp TIMESTAMPTZ DEFAULT now(),
  progress_percentage DECIMAL(5, 2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 9. Weather Data (for Construction Weather widget)
CREATE TABLE IF NOT EXISTS public.weather_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  district_id UUID NOT NULL REFERENCES public.districts(id),
  temperature DECIMAL(5, 2),
  rainfall DECIMAL(5, 2),
  condition TEXT,
  recorded_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 10. Project Delays (for Construction Weather widget)
CREATE TABLE IF NOT EXISTS public.project_delays (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  reason TEXT,
  rainfall_mm DECIMAL(5, 2),
  flagged_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 11. News Items (for News Ticker widget)
CREATE TABLE IF NOT EXISTS public.news_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  category TEXT,
  source_url TEXT,
  published_at TIMESTAMPTZ,
  cached_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schemes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenditures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.field_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weather_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_delays ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news_items ENABLE ROW LEVEL SECURITY;

-- Create RLS Policies
CREATE POLICY "Anyone can view" ON public.districts FOR SELECT USING (true);
CREATE POLICY "Anyone can view" ON public.schemes FOR SELECT USING (true);
CREATE POLICY "Anyone can view" ON public.facilities FOR SELECT USING (true);
CREATE POLICY "Anyone can view" ON public.projects FOR SELECT USING (true);
CREATE POLICY "Anyone can view" ON public.allocations FOR SELECT USING (true);
CREATE POLICY "Anyone can view" ON public.expenditures FOR SELECT USING (true);
CREATE POLICY "Anyone can view" ON public.milestones FOR SELECT USING (true);
CREATE POLICY "Anyone can view" ON public.field_evidence FOR SELECT USING (true);
CREATE POLICY "Anyone can view" ON public.weather_data FOR SELECT USING (true);
CREATE POLICY "Anyone can view" ON public.project_delays FOR SELECT USING (true);
CREATE POLICY "Anyone can view" ON public.news_items FOR SELECT USING (true);
```

---

## 📊 Sample Data

After creating tables, insert test data:

```sql
-- Insert a test district
INSERT INTO public.districts (name, state, population)
VALUES ('Rajkot', 'Gujarat', 3704665);

-- Insert a test scheme
INSERT INTO public.schemes (name, description, financial_year)
VALUES ('PHC Construction', 'Primary Health Center Construction', '2024-25');

-- Insert a test project
INSERT INTO public.projects (name, district_id, scheme_id, status, allocated_budget)
VALUES (
  'PHC Rajkot Main',
  (SELECT id FROM public.districts WHERE name = 'Rajkot' LIMIT 1),
  (SELECT id FROM public.schemes WHERE name = 'PHC Construction' LIMIT 1),
  'ongoing',
  50000000.00
);
```

---

## 🔗 Useful Links

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase SQL Editor Guide](https://supabase.com/docs/guides/database/sql-editor)
- [PostgreSQL Data Types](https://www.postgresql.org/docs/current/datatype.html)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)

---

## ✅ Checklist

- [ ] Created tables in Supabase
- [ ] Ran migrations successfully
- [ ] Verified RLS policies are in place
- [ ] Inserted test data
- [ ] App loads without 400 errors
- [ ] Admin can view empty projects list
- [ ] Admin can add new projects

---

**Last Updated**: November 22, 2025  
**Status**: Production Ready
