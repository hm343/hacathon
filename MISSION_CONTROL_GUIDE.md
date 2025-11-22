# 🎛️ Mission Control Dashboard - Architecture Guide

## Overview

The **Mission Control Dashboard** is a sophisticated "Command Center" for NHM Fund Monitor that combines:
- **Real-time financial metrics** with anomaly detection
- **Weather integration** from OpenMeteo API (FREE, no authentication)
- **Interactive maps** with Leaflet (Open Source, free)
- **News & policy updates** from public sources

This document details the complete architecture, widget system, and integration patterns.

---

## 🏗 Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                   React (Vite) Frontend                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │        Mission Control Dashboard (Bento Grid)            │  │
│  │  ┌─────────────┬──────────────┬─────────────────────┐   │  │
│  │  │  Financial  │  Construction│   Field Vision      │   │  │
│  │  │  Heartbeat  │  Weather     │   Map               │   │  │
│  │  │  (Progress) │  (OpenMeteo) │   (Leaflet)         │   │  │
│  │  └─────────────┴──────────────┴─────────────────────┘   │  │
│  │  ┌─────────────────────────────────────────────────┐    │  │
│  │  │  News & Policy Ticker                           │    │  │
│  │  │  (Free News API Integration)                    │    │  │
│  │  └─────────────────────────────────────────────────┘    │  │
│  └──────────────────────────────────────────────────────────┘  │
└──────────┬──────────────────────────────────────────────────────┘
           │
    ┌──────┴────────┬──────────────┬─────────────────┐
    │               │              │                 │
    ▼               ▼              ▼                 ▼
Supabase       OpenMeteo API   Leaflet.js     News API/RSS
PostgreSQL     (Free)          (Free)         (Cached)
(allocations,  ├─ Current      ├─ Tiles      
 expenditures, │  Weather      ├─ Markers    
 projects,     ├─ Rainfall     └─ Popups     
 evidence)     └─ Forecast
```

---

## 📊 Widget System

### 1. **Financial Heartbeat Widget**

**Purpose**: Monitor fund burn rate with anomaly detection.

**Data Source**: Supabase `allocations` + `expenditures` tables

**Key Feature**: RED anomaly alert if Burn Rate < 20% but Time Elapsed > 50%

#### Component: `FinancialHeartbeatWidget.tsx`

```typescript
interface FinancialMetrics {
  totalAllocated: number;      // Total allocated budget
  totalExpended: number;       // Total spent
  burnRate: number;            // Percentage
  timeElapsedPercentage: number; // Fiscal year progress
  isAnomaly: boolean;          // RED flag?
  projectCount: number;
  lastUpdated: string;
}
```

#### Anomaly Detection Logic

```typescript
const isAnomaly = burnRate < 20 && timeElapsedPercentage > 50;

// Fiscal Year Calculation (Indian FY: April 1 - March 31)
const fiscalYearStart = new Date(fiscalYear, 3, 1);
const fiscalYearEnd = new Date(fiscalYear + 1, 2, 31);
const timeElapsedPercentage = (daysSinceStart / totalDaysInFY) * 100;
```

#### UI Features

- 🎯 **Progress Ring**: Animated SVG circle showing burn rate
- 🔴 **Anomaly Alert**: Red border + pulsing dot if critical
- 📊 **Metrics Grid**: Total Allocated, Expended, Projects, Time Elapsed
- 🔄 **Auto-refresh**: Every 5 minutes

---

### 2. **Construction Weather Widget**

**Purpose**: Flag construction projects as delayed if heavy rain detected.

**Data Source**: OpenMeteo API (FREE, no authentication required)

**Key Feature**: Auto-flag projects in a district if rainfall > 50mm

#### Component: `ConstructionWeatherWidget.tsx`

#### API: OpenMeteo Weather Data

```bash
# Free API - No authentication needed
GET https://api.open-meteo.com/v1/forecast
  ?latitude={lat}
  &longitude={lon}
  &current=temperature_2m,humidity,weather_code,wind_speed
  &daily=precipitation_sum
  &temperature_unit=celsius
  &timezone=Asia/Kolkata
```

**WMO Weather Codes:**
- 51-67: Various rain conditions
- 80-82: Heavy rain showers
- 95-99: Thunderstorm

#### Pre-defined District Coordinates

```typescript
const DISTRICT_COORDINATES = {
  'Rajkot': { lat: 22.3039, lon: 70.8022 },
  'Ahmedabad': { lat: 23.0225, lon: 72.5714 },
  'Surat': { lat: 21.1458, lon: 72.8342 },
  'Vadodara': { lat: 22.3072, lon: 73.1812 },
  // ... 6 more districts
};
```

#### Auto-Flagging Logic

```typescript
const flagProjectsForRain = async (district: string, rainfallMm: number) => {
  // Get all active projects in district
  const projects = await supabase
    .from('projects')
    .select('id, name')
    .eq('district', district)
    .eq('status', 'active');

  // For each project, create delay record
  for (const project of projects) {
    await supabase.from('project_delays').insert({
      project_id: project.id,
      delay_reason: 'Heavy rainfall affecting construction',
      external_factor: 'weather',
      rainfall_impact: rainfallMm,
      affected_days: rainfallMm > 100 ? 3 : 1
    });
  }
};
```

#### UI Features

- 🌧️ **Current Weather**: Temperature, condition, humidity, wind
- 📈 **Rainfall Bar**: Visual representation of 24-hour rainfall
- 🚨 **Heavy Rain Alert**: Animated alert if >50mm
- 📋 **Flagged Projects**: List of projects delayed due to weather

---

### 3. **Field Vision Widget**

**Purpose**: Interactive map showing PHC locations with latest field evidence.

**Data Source**: Supabase `projects` (geo-coordinates) + `field_evidence` (photos)

**Map Library**: Leaflet (Free, Open Source)

#### Component: `FieldVisionWidget.tsx`

#### Leaflet Integration

```html
<!-- Add to index.html or load dynamically -->
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
```

#### Data Flow

```typescript
// 1. Fetch all PHC locations in district
const projects = await supabase
  .from('projects')
  .select('id, name, phc_location_latitude, phc_location_longitude, status')
  .eq('district', selectedDistrict);

// 2. For each project, fetch latest 5 evidence photos
for (const project of projects) {
  const evidence = await supabase
    .from('field_evidence')
    .select('photo_url, timestamp, progress_percentage')
    .eq('project_id', project.id)
    .order('timestamp', { ascending: false })
    .limit(5);
}

// 3. Create circle markers on map
const marker = L.circleMarker([latitude, longitude], {
  radius: 8,
  fillColor: status === 'active' ? '#10b981' : '#ef4444',
  color: '#fff',
  weight: 2,
  opacity: 1,
  fillOpacity: 0.8
});
```

#### Marker Colors

- 🟢 **Green**: Active PHC
- 🔴 **Red**: Inactive PHC

#### UI Features

- 🗺️ **OpenStreetMap Tiles**: Free map layer
- 📍 **Circle Markers**: PHC locations
- 📸 **Evidence Photos**: Latest 5 photos per PHC
- 🔀 **Photo Navigation**: Previous/Next buttons
- 📊 **Progress Indicator**: Percentage completion
- 📌 **Sidebar Panel**: Shows PHC details + photos when marker clicked

---

### 4. **News & Policy Ticker Widget**

**Purpose**: Display latest policy updates and news related to Gujarat Health/NHM.

**Data Source**: 
- Primary: NewsData.io API (Free tier available)
- Fallback: RSS feeds or cached data

**Caching**: Supabase `news_cache` table (expires after 24 hours)

#### Component: `NewsAndPolicyWidget.tsx`

#### News Source Options

**Option 1: NewsData.io** (Recommended - Free tier)
```bash
GET https://newsdata.io/api/1/news
  ?q=Gujarat Health NHM
  &country=in
  &language=en
  &sorting=latest
  # No API key needed for basic tier
```

**Option 2: RSS Feeds** (Backup)
```
- https://feeds.reuters.com/reuters/healthNews
- https://feeds.bbc.co.uk/news/health/rss.xml
- https://economictimes.indiatimes.com/feeds/infra.cms
```

#### Mock Data Structure

```typescript
interface NewsItem {
  id: string;
  title: string;
  description: string;
  source: string;
  url: string;
  publishedDate: string;
  imageUrl?: string;
  category: 'policy' | 'health' | 'infrastructure' | 'budget';
}
```

#### Category Colors

- 🟣 **Purple**: Policy updates
- 🟢 **Green**: Budget announcements
- 🔵 **Blue**: Infrastructure projects
- 🟠 **Orange**: Health initiatives

#### Caching Strategy

```typescript
// 1. Try to get cached news
let news = await getCachedNews();

// 2. If cache expired, fetch fresh
if (news.length === 0) {
  news = await fetchNewsFromSources();
  
  // 3. Cache for 24 hours
  for (const item of news) {
    await supabase.from('news_cache').insert({
      title: item.title,
      description: item.description,
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000)
    });
  }
}
```

#### UI Features

- 📰 **News Cards**: Title, source, timestamp, category
- 🖼️ **Thumbnail Images**: News article preview
- ⏱️ **Relative Time**: "2h ago", "1d ago"
- 📖 **Expandable**: Click to read full description
- 🔗 **External Link**: "Read Full Article" button
- 🔄 **Manual Refresh**: Button to fetch latest news

---

## 🎨 Bento Grid Layout

### Responsive Design

```css
/* Desktop (lg+) */
grid-cols-1 lg:grid-cols-4

/* Widget Positioning */
Financial Heartbeat:  col-span-2, row-span-1
Weather Widget:       col-span-2, row-span-1
Field Vision Map:     col-span-4, row-span-2
News Ticker:          col-span-4, row-span-2

/* Mobile */
All widgets: col-span-1 (full width)
```

### Component: `MissionControlDashboard.tsx`

#### Dashboard Controls

```typescript
interface DashboardSettings {
  selectedDistrict: string;   // Rajkot, Ahmedabad, etc.
  fiscalYear: number;        // 2024, 2025, 2026
  refreshInterval: number;   // 1-60 minutes
  autoRefresh: boolean;      // Enable/disable auto-refresh
}
```

#### Selector Options

- **District**: All 33 Gujarat districts
- **Fiscal Year**: 2024-25, 2025-26, 2026-27
- **Auto-Refresh**: Toggle with interval slider
- **Manual Refresh**: Refresh all widgets now

---

## 🗄️ Supabase Schema

### New Tables

```sql
-- 1. ALLOCATIONS (Fund tracking)
allocations (
  id UUID PRIMARY KEY,
  project_id UUID FK,
  district VARCHAR,
  allocated_amount DECIMAL,
  allocation_date DATE,
  fiscal_year INTEGER,
  scheme_name VARCHAR,
  status VARCHAR,
  created_at TIMESTAMP
)

-- 2. EXPENDITURES (Actual spending)
expenditures (
  id UUID PRIMARY KEY,
  project_id UUID FK,
  allocation_id UUID FK,
  amount DECIMAL,
  expense_date DATE,
  expense_type VARCHAR,
  vendor_name VARCHAR,
  receipt_url VARCHAR,
  approver_id UUID FK,
  status VARCHAR,
  created_at TIMESTAMP
)

-- 3. WEATHER_DATA (Cached weather)
weather_data (
  id UUID PRIMARY KEY,
  district VARCHAR UNIQUE,
  latitude DECIMAL,
  longitude DECIMAL,
  temperature DECIMAL,
  humidity INTEGER,
  rainfall_mm DECIMAL,
  weather_condition VARCHAR,
  wind_speed DECIMAL,
  last_fetched TIMESTAMP
)

-- 4. PROJECT_DELAYS (Weather/other delays)
project_delays (
  id UUID PRIMARY KEY,
  project_id UUID FK,
  delay_reason VARCHAR,
  external_factor VARCHAR,
  affected_days INTEGER,
  rainfall_impact DECIMAL,
  temperature_impact VARCHAR,
  flagged_date TIMESTAMP,
  resolved BOOLEAN
)

-- 5. FIELD_EVIDENCE (Auditor photos)
field_evidence (
  id UUID PRIMARY KEY,
  project_id UUID FK,
  auditor_id UUID FK,
  photo_url VARCHAR,
  geo_latitude DECIMAL,
  geo_longitude DECIMAL,
  timestamp TIMESTAMP,
  milestone_name VARCHAR,
  progress_percentage INTEGER,
  weather_conditions VARCHAR,
  notes TEXT,
  compliance_status VARCHAR,
  created_at TIMESTAMP
)

-- 6. ANOMALY_RECORDS (Burn rate anomalies)
anomaly_records (
  id UUID PRIMARY KEY,
  project_id UUID FK,
  anomaly_type VARCHAR,
  burn_rate_percentage DECIMAL,
  time_elapsed_percentage DECIMAL,
  funds_expended DECIMAL,
  allocated_budget DECIMAL,
  severity VARCHAR,
  status VARCHAR,
  flagged_date TIMESTAMP,
  created_at TIMESTAMP
)

-- 7. NEWS_CACHE (Cached news)
news_cache (
  id UUID PRIMARY KEY,
  title VARCHAR,
  description TEXT,
  source VARCHAR,
  category VARCHAR,
  url VARCHAR UNIQUE,
  published_date TIMESTAMP,
  image_url VARCHAR,
  keywords VARCHAR[],
  cached_at TIMESTAMP,
  expires_at TIMESTAMP
)
```

### Indexes for Performance

```sql
CREATE INDEX idx_allocations_project ON allocations(project_id);
CREATE INDEX idx_allocations_district ON allocations(district);
CREATE INDEX idx_expenditures_project ON expenditures(project_id);
CREATE INDEX idx_field_evidence_timestamp ON field_evidence(timestamp DESC);
CREATE INDEX idx_weather_district ON weather_data(district);
CREATE INDEX idx_news_keywords ON news_cache USING gin(keywords);
```

---

## 🔐 Row Level Security (RLS)

```sql
-- Allocations: Readable by all authenticated users
CREATE POLICY "Allocations readable"
  ON allocations FOR SELECT
  TO authenticated
  USING (true);

-- Expenditures: Insertable by editors and admins
CREATE POLICY "Expenditures insertable by editors"
  ON expenditures FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('editor', 'admin')
    )
  );

-- Weather data: Publicly readable, service role updatable
CREATE POLICY "Weather readable"
  ON weather_data FOR SELECT
  USING (true);

CREATE POLICY "Weather updatable by service"
  ON weather_data FOR UPDATE
  TO service_role
  USING (true);

-- Field evidence: Readable by authenticated, insertable by auditors
CREATE POLICY "Evidence readable"
  ON field_evidence FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Evidence insertable by auditors"
  ON field_evidence FOR INSERT
  TO authenticated
  WITH CHECK (
    auditor_id = auth.uid() OR
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );
```

---

## 📦 Dependencies

### Core Libraries
```json
{
  "react": "^18.3.1",
  "typescript": "^5.x",
  "tailwindcss": "^3.x",
  "vite": "^5.x"
}
```

### Data & State
```json
{
  "@tanstack/react-query": "^5.x",
  "@supabase/supabase-js": "^2.x",
  "zustand": "^4.x"
}
```

### Maps & Visualization
```json
{
  "leaflet": "^1.9.4",
  "react-leaflet": "^4.x"
}
```

### UI Components
```json
{
  "lucide-react": "^latest",
  "shadcn/ui": "components"
}
```

### Forms
```json
{
  "react-hook-form": "^7.x",
  "zod": "^3.x"
}
```

---

## 🚀 Usage

### 1. Access the Dashboard

```
Navigate to: http://localhost:5173/mission-control
```

### 2. Select District & Fiscal Year

Use the control panel to filter data by:
- District (Rajkot, Ahmedabad, etc.)
- Fiscal Year (2024-25, 2025-26, etc.)

### 3. Auto-Refresh Configuration

- Toggle **Auto-Refresh**: Enable/disable automatic updates
- Adjust **Interval**: 1-60 minutes between refreshes
- Manual Refresh: Click refresh icon for immediate update

### 4. Interact with Widgets

**Financial Heartbeat**:
- Hover over progress ring for details
- Red indicates anomaly

**Weather Widget**:
- Select district at top
- View current conditions
- See flagged projects if rain detected

**Field Vision Map**:
- Click markers to view PHC details
- Scroll through evidence photos
- Progress bar shows completion percentage

**News Ticker**:
- Click news cards to expand
- View full description
- Click "Read Full Article" for external link

---

## 🔄 Data Refresh Flow

### Financial Heartbeat
```
Every 5 minutes:
1. Fetch allocations for fiscal year
2. Fetch expenditures for fiscal year
3. Calculate burn rate
4. Check for anomalies
5. Auto-insert anomaly records if detected
```

### Weather Widget
```
Every 30 minutes:
1. Call OpenMeteo API for selected district
2. Cache weather data in Supabase
3. Check rainfall > 50mm
4. Auto-create project_delays for affected projects
5. Update project weather_impact flag
```

### Field Vision Map
```
On demand:
1. Fetch projects with geo-coordinates
2. For each project, fetch latest 5 evidence photos
3. Render markers on Leaflet map
4. Show photos in sidebar on marker click
```

### News Ticker
```
On page load:
1. Check news_cache table for unexpired items
2. If cache expired, fetch fresh from API
3. Insert into news_cache
4. Refresh every 4 hours
```

---

## 🐛 Troubleshooting

### Leaflet Not Loading
- Ensure Leaflet CSS/JS are loaded from CDN in index.html
- Check browser console for errors
- Verify `(window as any).L` is available

### Weather API Errors
- OpenMeteo is free and reliable
- No API key needed
- Max 10,000 requests/month free

### News Cache Issues
- Check news_cache table expiry
- Manual refresh clears cache and fetches fresh
- Ensure news API is accessible

### Map Markers Not Showing
- Verify geo_latitude/longitude in projects table
- Check coordinates are valid (lat: -90 to 90, lon: -180 to 180)
- Ensure field_evidence records have valid photo URLs

---

## 📈 Performance Tips

### Query Optimization
1. Index district, fiscal_year in allocations
2. Batch fetch evidence photos instead of individual queries
3. Cache weather data for 30 minutes
4. Paginate news results

### Frontend Optimization
1. Lazy load widget components
2. Memoize expensive calculations
3. Use React.memo for map components
4. Debounce district/year selection

### Database Optimization
1. Partition large tables by district
2. Archive old allocation/expenditure records
3. Regular vacuum for PostgreSQL
4. Monitor query performance with EXPLAIN

---

## 🎯 Next Phase Enhancements

### Phase 2
- Real-time data sync with Supabase live subscriptions
- Predictive analytics for project delays
- Custom report generation (PDF/Excel)
- Mobile-responsive field auditor interface

### Phase 3
- AI-powered anomaly detection with ML models
- Integration with state treasury systems
- Mobile app for iOS/Android
- Video evidence upload support
- 3D construction progress visualization

---

## 📞 Support

For issues or questions:
1. Check Supabase logs for backend errors
2. Verify browser console for frontend errors
3. Ensure all environment variables are configured
4. Test individual widgets in isolation

---

**Version**: 2.0.0 (Mission Control)  
**Last Updated**: November 2025  
**Status**: Production Ready

