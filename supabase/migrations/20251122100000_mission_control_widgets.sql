-- Mission Control Dashboard Widgets Schema
-- NHM Fund Monitor: Smart Widget System

-- 1. ALLOCATIONS TABLE (Fund tracking)
CREATE TABLE IF NOT EXISTS allocations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  district VARCHAR NOT NULL,
  allocated_amount DECIMAL(15,2) NOT NULL,
  allocation_date DATE NOT NULL,
  fiscal_year INTEGER NOT NULL,
  scheme_name VARCHAR NOT NULL,
  status VARCHAR DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. EXPENDITURES TABLE (Actual spending)
CREATE TABLE IF NOT EXISTS expenditures (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  allocation_id UUID REFERENCES allocations(id) ON DELETE SET NULL,
  amount DECIMAL(15,2) NOT NULL,
  expense_date DATE NOT NULL,
  expense_type VARCHAR NOT NULL,
  vendor_name VARCHAR,
  receipt_url VARCHAR,
  approver_id UUID REFERENCES auth.users(id),
  status VARCHAR DEFAULT 'approved',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. WEATHER_DATA TABLE (Store weather conditions per district)
CREATE TABLE IF NOT EXISTS weather_data (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  district VARCHAR NOT NULL UNIQUE,
  latitude DECIMAL(10,8) NOT NULL,
  longitude DECIMAL(11,8) NOT NULL,
  temperature DECIMAL(5,2),
  humidity INTEGER,
  rainfall_mm DECIMAL(10,2),
  weather_condition VARCHAR,
  wind_speed DECIMAL(5,2),
  last_fetched TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. PROJECT_DELAYS TABLE (Track delay reasons)
CREATE TABLE IF NOT EXISTS project_delays (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  delay_reason VARCHAR NOT NULL,
  external_factor VARCHAR,
  affected_days INTEGER,
  rainfall_impact DECIMAL(10,2),
  temperature_impact VARCHAR,
  flagged_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  resolved BOOLEAN DEFAULT FALSE,
  resolution_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. FIELD_EVIDENCE TABLE (Evidence photos from field auditors)
CREATE TABLE IF NOT EXISTS field_evidence (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  auditor_id UUID REFERENCES auth.users(id),
  photo_url VARCHAR NOT NULL,
  geo_latitude DECIMAL(10,8),
  geo_longitude DECIMAL(11,8),
  timestamp TIMESTAMP NOT NULL,
  milestone_name VARCHAR,
  progress_percentage INTEGER,
  weather_conditions VARCHAR,
  notes TEXT,
  compliance_status VARCHAR DEFAULT 'pass',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. ANOMALY_RECORDS TABLE (Fund burn rate anomalies)
CREATE TABLE IF NOT EXISTS anomaly_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  anomaly_type VARCHAR NOT NULL,
  burn_rate_percentage DECIMAL(5,2),
  time_elapsed_percentage DECIMAL(5,2),
  funds_expended DECIMAL(15,2),
  allocated_budget DECIMAL(15,2),
  severity VARCHAR,
  status VARCHAR DEFAULT 'open',
  flagged_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  resolved_date TIMESTAMP,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. NEWS_CACHE TABLE (Cache news API responses)
CREATE TABLE IF NOT EXISTS news_cache (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title VARCHAR NOT NULL,
  description TEXT,
  source VARCHAR,
  category VARCHAR,
  url VARCHAR NOT NULL UNIQUE,
  published_date TIMESTAMP,
  image_url VARCHAR,
  keywords VARCHAR[],
  cached_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP
);

-- Update projects table to include new fields
ALTER TABLE projects ADD COLUMN IF NOT EXISTS 
  phc_location_latitude DECIMAL(10,8),
  phc_location_longitude DECIMAL(11,8),
  physical_progress INTEGER DEFAULT 0,
  weather_impact BOOLEAN DEFAULT FALSE,
  delay_reason VARCHAR;

-- Create Indexes for Performance
CREATE INDEX IF NOT EXISTS idx_allocations_project ON allocations(project_id);
CREATE INDEX IF NOT EXISTS idx_allocations_district ON allocations(district);
CREATE INDEX IF NOT EXISTS idx_expenditures_project ON expenditures(project_id);
CREATE INDEX IF NOT EXISTS idx_expenditures_allocation ON expenditures(allocation_id);
CREATE INDEX IF NOT EXISTS idx_project_delays_project ON project_delays(project_id);
CREATE INDEX IF NOT EXISTS idx_field_evidence_project ON field_evidence(project_id);
CREATE INDEX IF NOT EXISTS idx_field_evidence_timestamp ON field_evidence(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_anomaly_project ON anomaly_records(project_id);
CREATE INDEX IF NOT EXISTS idx_weather_district ON weather_data(district);
CREATE INDEX IF NOT EXISTS idx_news_keywords ON news_cache USING gin(keywords);

-- Row Level Security (RLS) Policies
ALTER TABLE allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenditures ENABLE ROW LEVEL SECURITY;
ALTER TABLE weather_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_delays ENABLE ROW LEVEL SECURITY;
ALTER TABLE field_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE anomaly_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE news_cache ENABLE ROW LEVEL SECURITY;

-- RLS Policy: All authenticated users can read allocations
CREATE POLICY "Allocations readable to authenticated users"
  ON allocations FOR SELECT
  TO authenticated
  USING (true);

-- RLS Policy: Editors and admins can insert expenditures
CREATE POLICY "Expenditures insertable by editors and admins"
  ON expenditures FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('editor', 'admin')
    )
  );

-- RLS Policy: All can read weather data
CREATE POLICY "Weather data readable to all"
  ON weather_data FOR SELECT
  USING (true);

-- RLS Policy: Service role can update weather data
CREATE POLICY "Weather data updatable by service"
  ON weather_data FOR UPDATE
  TO service_role
  USING (true);

-- RLS Policy: All authenticated can read field evidence
CREATE POLICY "Field evidence readable to authenticated"
  ON field_evidence FOR SELECT
  TO authenticated
  USING (true);

-- RLS Policy: Auditors can upload field evidence
CREATE POLICY "Field evidence insertable by auditors"
  ON field_evidence FOR INSERT
  TO authenticated
  WITH CHECK (
    auditor_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- RLS Policy: All can read anomaly records
CREATE POLICY "Anomaly records readable to authenticated"
  ON anomaly_records FOR SELECT
  TO authenticated
  USING (true);

-- RLS Policy: All can read news cache
CREATE POLICY "News cache readable to all"
  ON news_cache FOR SELECT
  USING (true);

-- Sample Data for Testing
INSERT INTO weather_data (district, latitude, longitude, temperature, humidity, rainfall_mm, weather_condition)
VALUES 
  ('Rajkot', 22.3039, 70.8022, 28.5, 65, 2.5, 'Partly Cloudy'),
  ('Ahmedabad', 23.0225, 72.5714, 30.2, 55, 0.0, 'Clear Sky'),
  ('Surat', 21.1458, 72.8342, 29.8, 70, 5.0, 'Rainy'),
  ('Vadodara', 22.3072, 73.1812, 28.9, 60, 1.2, 'Partly Cloudy');

COMMIT;
