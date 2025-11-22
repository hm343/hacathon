-- Create enum for user roles
CREATE TYPE public.user_role AS ENUM ('admin', 'auditor', 'viewer');

-- Create enum for project status
CREATE TYPE public.project_status AS ENUM ('planned', 'ongoing', 'completed', 'delayed', 'suspended');

-- Create enum for milestone status
CREATE TYPE public.milestone_status AS ENUM ('pending', 'in_progress', 'completed', 'delayed');

-- Create enum for anomaly types
CREATE TYPE public.anomaly_type AS ENUM ('fund_mismatch', 'delayed_update', 'progress_mismatch', 'missing_evidence');

-- Create enum for anomaly severity
CREATE TYPE public.anomaly_severity AS ENUM ('low', 'medium', 'high', 'critical');

-- Create enum for facility types
CREATE TYPE public.facility_type AS ENUM ('PHC', 'CHC', 'SDH', 'DH', 'Medical_College');

-- 1. Districts table
CREATE TABLE public.districts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  code TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  role public.user_role NOT NULL DEFAULT 'viewer',
  district_id UUID REFERENCES public.districts(id),
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Facilities table
CREATE TABLE public.facilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type public.facility_type NOT NULL,
  district_id UUID NOT NULL REFERENCES public.districts(id),
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Schemes table
CREATE TABLE public.schemes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  financial_year TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Projects table
CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  scheme_id UUID NOT NULL REFERENCES public.schemes(id),
  facility_id UUID REFERENCES public.facilities(id),
  district_id UUID NOT NULL REFERENCES public.districts(id),
  start_date DATE NOT NULL,
  end_date DATE,
  total_grant_amount DECIMAL(15, 2) NOT NULL DEFAULT 0,
  status public.project_status NOT NULL DEFAULT 'planned',
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Fund allocations table
CREATE TABLE public.fund_allocations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  amount_allocated DECIMAL(15, 2) NOT NULL,
  financial_year TEXT NOT NULL,
  sanction_order_no TEXT,
  allocation_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. Expenditures table
CREATE TABLE public.expenditures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  amount DECIMAL(15, 2) NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  description TEXT,
  payment_ref_no TEXT,
  entered_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. Milestones table
CREATE TABLE public.milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  target_date DATE NOT NULL,
  weightage DECIMAL(5, 2) NOT NULL DEFAULT 0 CHECK (weightage >= 0 AND weightage <= 100),
  status public.milestone_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 9. Milestone updates table
CREATE TABLE public.milestone_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  milestone_id UUID NOT NULL REFERENCES public.milestones(id) ON DELETE CASCADE,
  auditor_id UUID NOT NULL REFERENCES auth.users(id),
  status public.milestone_status NOT NULL,
  physical_progress_pct DECIMAL(5, 2) NOT NULL DEFAULT 0 CHECK (physical_progress_pct >= 0 AND physical_progress_pct <= 100),
  remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 10. Media files table
CREATE TABLE public.media_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  milestone_update_id UUID NOT NULL REFERENCES public.milestone_updates(id) ON DELETE CASCADE,
  file_url TEXT NOT NULL,
  file_type TEXT NOT NULL,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  captured_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 11. Anomalies table
CREATE TABLE public.anomalies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  type public.anomaly_type NOT NULL,
  description TEXT NOT NULL,
  severity public.anomaly_severity NOT NULL DEFAULT 'medium',
  status TEXT NOT NULL DEFAULT 'open',
  detected_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at TIMESTAMPTZ,
  resolved_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schemes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fund_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenditures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.milestone_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anomalies ENABLE ROW LEVEL SECURITY;

-- Create helper function to check user role
CREATE OR REPLACE FUNCTION public.get_user_role(user_id UUID)
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = user_id;
$$;

-- RLS Policies for profiles
CREATE POLICY "Users can view all profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- RLS Policies for districts (read-only for all authenticated users)
CREATE POLICY "Anyone can view districts" ON public.districts FOR SELECT USING (true);

-- RLS Policies for facilities
CREATE POLICY "Anyone can view facilities" ON public.facilities FOR SELECT USING (true);
CREATE POLICY "Admins can manage facilities" ON public.facilities FOR ALL USING (get_user_role(auth.uid()) = 'admin');

-- RLS Policies for schemes
CREATE POLICY "Anyone can view schemes" ON public.schemes FOR SELECT USING (true);
CREATE POLICY "Admins can manage schemes" ON public.schemes FOR ALL USING (get_user_role(auth.uid()) = 'admin');

-- RLS Policies for projects
CREATE POLICY "Anyone can view projects" ON public.projects FOR SELECT USING (true);
CREATE POLICY "Admins can manage projects" ON public.projects FOR ALL USING (get_user_role(auth.uid()) = 'admin');

-- RLS Policies for fund_allocations
CREATE POLICY "Anyone can view fund allocations" ON public.fund_allocations FOR SELECT USING (true);
CREATE POLICY "Admins can manage fund allocations" ON public.fund_allocations FOR ALL USING (get_user_role(auth.uid()) = 'admin');

-- RLS Policies for expenditures
CREATE POLICY "Anyone can view expenditures" ON public.expenditures FOR SELECT USING (true);
CREATE POLICY "Admins can manage expenditures" ON public.expenditures FOR ALL USING (get_user_role(auth.uid()) = 'admin');

-- RLS Policies for milestones
CREATE POLICY "Anyone can view milestones" ON public.milestones FOR SELECT USING (true);
CREATE POLICY "Admins can manage milestones" ON public.milestones FOR ALL USING (get_user_role(auth.uid()) = 'admin');

-- RLS Policies for milestone_updates
CREATE POLICY "Anyone can view milestone updates" ON public.milestone_updates FOR SELECT USING (true);
CREATE POLICY "Auditors can create milestone updates" ON public.milestone_updates FOR INSERT WITH CHECK (get_user_role(auth.uid()) IN ('auditor', 'admin'));
CREATE POLICY "Auditors can update own milestone updates" ON public.milestone_updates FOR UPDATE USING (auditor_id = auth.uid() OR get_user_role(auth.uid()) = 'admin');

-- RLS Policies for media_files
CREATE POLICY "Anyone can view media files" ON public.media_files FOR SELECT USING (true);
CREATE POLICY "Auditors can upload media files" ON public.media_files FOR INSERT WITH CHECK (get_user_role(auth.uid()) IN ('auditor', 'admin'));

-- RLS Policies for anomalies
CREATE POLICY "Anyone can view anomalies" ON public.anomalies FOR SELECT USING (true);
CREATE POLICY "Admins can manage anomalies" ON public.anomalies FOR ALL USING (get_user_role(auth.uid()) = 'admin');

-- Create trigger function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', 'User'),
    NEW.email,
    COALESCE((NEW.raw_user_meta_data->>'role')::public.user_role, 'viewer')
  );
  RETURN NEW;
END;
$$;

-- Create trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Insert sample districts
INSERT INTO public.districts (name, code) VALUES
  ('Ahmedabad', 'AMD'),
  ('Surat', 'SRT'),
  ('Vadodara', 'VDR'),
  ('Rajkot', 'RJT'),
  ('Gandhinagar', 'GNR'),
  ('Bhavnagar', 'BHV'),
  ('Jamnagar', 'JMN'),
  ('Junagadh', 'JNG'),
  ('Mehsana', 'MHS'),
  ('Anand', 'AND');