# 🎛️ NHM Fund Monitor - Mission Control Dashboard

A **Mission Control Command Center** for monitoring and managing health infrastructure projects across Gujarat. Built with React, TypeScript, Tailwind CSS, and Supabase. Features real-time financial tracking, weather integration, interactive maps, and policy updates.

**Status**: 🚀 Production Ready | **Version**: 2.0 | **New**: Mission Control Dashboard with Smart Widgets

## 📋 Table of Contents

- [Overview](#overview)
- [✨ What's New: Mission Control Dashboard](#whats-new-mission-control-dashboard)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Setup & Installation](#setup--installation)
- [Environment Variables](#environment-variables)
- [Mission Control Widgets](#mission-control-widgets)
- [User Roles & Access Control](#user-roles--access-control)
- [Usage Guide](#usage-guide)
- [Admin Panel](#admin-panel)
- [Database Schema](#database-schema)
- [Development](#development)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

## 🎯 Overview

NHM Fund Monitor is a centralized **Command Center** (Bento Grid Layout) for:
- 🎯 **Real-time financial tracking** with automatic anomaly detection
- 🌤️ **Weather integration** for construction project delays
- 🗺️ **Interactive maps** with field auditor evidence photos
- 📰 **Policy & news ticker** for latest health updates
- 👥 **User and permission management**
- ⚙️ **System administration and configuration**

### NEW: Mission Control Dashboard 🚀

A modern widget-based **Command Center** accessible at `/mission-control`:

```
┌─────────────────────────────────────────────────────────────┐
│ 🎛️  MISSION CONTROL - NHM Fund Monitor                      │
├────────────────────┬────────────────────────────────────────┤
│  Financial         │  Construction Weather (OpenMeteo)      │
│  Heartbeat 💰      │  - Real-time conditions               │
│  (Fund Burn Rate)  │  - Auto-flag projects if heavy rain   │
├────────────────────┴────────────────────────────────────────┤
│  Field Vision Map (Leaflet)                                 │
│  - PHC locations with pins                                 │
│  - Click to view latest evidence photos                    │
├─────────────────────────────────────────────────────────────┤
│  News & Policy Ticker                                       │
│  - Latest Gujarat Health / NHM updates                     │
│  - Categorized by Policy, Budget, Infrastructure, Health   │
└─────────────────────────────────────────────────────────────┘
```

## ✨ What's New: Mission Control Dashboard

### 🎛️ Smart Widgets System

#### 1. **Financial Heartbeat** 💰
- Animated progress ring showing fund burn rate
- **RED ALERT**: Anomaly if Burn Rate < 20% but Time Elapsed > 50%
- Real-time fiscal year metrics (April 1 - March 31)
- Auto-detects low utilization and creates anomaly records
- **Source**: Supabase `allocations` + `expenditures` tables

#### 2. **Construction Weather** 🌧️
- **FREE API**: OpenMeteo (no authentication required)
- Fetches current weather for selected district
- **Auto-flags projects**: If rainfall > 50mm, automatically marks as "delayed"
- Shows temperature, humidity, wind speed
- Highlights flagged projects in real-time
- **Support**: All 33 Gujarat districts

#### 3. **Field Vision Map** 🗺️
- **Technology**: Leaflet.js (Open Source, free)
- Interactive map showing PHC (Primary Health Center) locations
- **Circle markers**:
  - 🟢 Green: Active PHCs
  - 🔴 Red: Inactive PHCs
- Click pin to view latest field auditor evidence photos
- Progress percentage for each milestone
- Sidebar with photo navigation and details

#### 4. **News & Policy Ticker** 📰
- Latest updates on Gujarat Health & NHM
- **Category colors**: Policy 🟣, Budget 🟢, Infrastructure 🔵, Health 🟠
- Cached for 24 hours (fast loading)
- Click to expand and read full description
- External link to original article
- Manual refresh button
- Relative timestamps ("2h ago", "1d ago")

---

## ✨ Features

### User Features
- ✅ User authentication and registration
- ✅ Role-based access control (Viewer, Editor, Admin)
- ✅ Dashboard with project overview
- ✅ Project management and tracking
- ✅ District information management
- ✅ Anomaly detection and alerts
- ✅ Search and filter capabilities
- ✅ Responsive design

### Admin Features
- ✅ Separate admin panel (`/admin`)
- ✅ User management (Create, Edit, Delete)
- ✅ Project administration
- ✅ District administration
- ✅ System settings and configuration
- ✅ API key management

## 🛠 Tech Stack

- **Frontend**: React 18.3.1, TypeScript, Vite
- **Styling**: Tailwind CSS, Shadcn/ui
- **Routing**: React Router 6.30.1
- **Backend**: Supabase (PostgreSQL, Auth, RLS)
- **Form Management**: React Hook Form, Zod
- **Data Fetching**: React Query 5.83.0
- **Maps**: Leaflet 1.9.4 (Open Source)
- **Weather**: OpenMeteo API (Free, no auth required)
- **News**: NewsData.io API (Free tier available)

## 📁 Project Structure

```
src/
├── components/
│   ├── MissionControlDashboard.tsx          ← NEW: Bento Grid Layout
│   ├── widgets/                              ← NEW: Smart Widgets
│   │   ├── FinancialHeartbeatWidget.tsx
│   │   ├── ConstructionWeatherWidget.tsx
│   │   ├── FieldVisionWidget.tsx
│   │   └── NewsAndPolicyWidget.tsx
│   ├── AdminLayout.tsx
│   ├── DashboardLayout.tsx
│   ├── NavLink.tsx
│   ├── ProtectedRoute.tsx
│   └── ui/
├── pages/
│   ├── Auth.tsx
│   ├── AdminAuth.tsx
│   ├── Dashboard.tsx
│   ├── Admin.tsx
│   ├── AdminDashboard.tsx
│   ├── Projects.tsx
│   ├── Districts.tsx
│   ├── Anomalies.tsx
│   ├── UsersManagement.tsx
│   └── AdminSettings.tsx
├── hooks/
├── integrations/supabase/
├── lib/
├── App.tsx
└── main.tsx

supabase/
├── config.toml
└── migrations/
    ├── 20251122074340_initial_schema.sql
    ├── 20251122074410_auth_roles.sql
    ├── 20251122074433_admin_setup.sql
    └── 20251122100000_mission_control_widgets.sql  ← NEW: Widget Tables
```

## 🚀 Quick Start

### Installation

```bash
# Clone repository
git clone <repository-url>
cd gujarat-health-watch-main

# Install dependencies
npm install

# Install Map Library (Leaflet)
npm install leaflet

# Setup environment variables
# Create .env.local with Supabase credentials
echo "VITE_SUPABASE_URL=your_supabase_url" > .env.local
echo "VITE_SUPABASE_PUBLISHABLE_KEY=your_public_key" >> .env.local

# Run development server
npm run dev

# Access Mission Control Dashboard
# Navigate to: http://localhost:5173/mission-control
```

---

## 🎛️ Mission Control Widgets

### Accessing the Dashboard

```
URL: http://localhost:5173/mission-control
```

### Widget Controls

**District Selector**: Choose from all 33 Gujarat districts
- Rajkot, Ahmedabad, Surat, Vadodara, Jamnagar, Bhavnagar, etc.

**Fiscal Year**: Select FY 2024-25, 2025-26, or 2026-27

**Auto-Refresh**: Toggle automatic widget refresh (1-60 minute intervals)

**Manual Refresh**: Click refresh icon for immediate update

### 1️⃣ Financial Heartbeat Widget

**What it does**:
- Shows fund burn rate as animated progress ring
- Detects anomalies automatically
- Flags critical situations with RED alert

**Anomaly Detection**:
- 🔴 **RED ALERT** if: Burn Rate < 20% AND Time Elapsed > 50%
- This means only 20% of budget spent but already 50% through fiscal year

**Data Source**: `allocations` + `expenditures` Supabase tables

**Metrics Displayed**:
- Total Allocated Budget (₹ Crore)
- Total Expended (₹ Crore)
- Burn Rate Percentage (%)
- Fiscal Year Progress (%)
- Project Count

**Auto-refresh**: Every 5 minutes

---

### 2️⃣ Construction Weather Widget

**What it does**:
- Fetches real-time weather from **OpenMeteo API** (FREE)
- Automatically flags projects as delayed if heavy rain detected

**Weather Integration**:
- **API**: https://api.open-meteo.com/v1/forecast (No auth needed!)
- **Data**: Temperature, humidity, rainfall, wind speed, conditions
- **Coverage**: All 33 Gujarat districts

**Auto-Flagging Logic**:
- If rainfall **> 50mm** in a district:
  - All active projects in that district get flagged
  - Delay record created automatically
  - Project marked with weather impact
  - Weather reason documented

**Features**:
- Current temperature & weather condition
- Humidity percentage
- Wind speed (km/h)
- 24-hour rainfall amount
- List of affected projects

**Data Stored**:
- `weather_data` table (cached)
- `project_delays` table (new records for affected projects)
- `projects.weather_impact` flag updated

**Auto-refresh**: Every 30 minutes

---

### 3️⃣ Field Vision Map Widget

**What it does**:
- Interactive map showing all PHC locations in selected district
- Click any pin to view latest evidence photos from field auditors

**Map Technology**:
- **Library**: Leaflet.js (Open Source, free)
- **Tiles**: OpenStreetMap (free, no auth required)
- **Markers**: Circle markers for each PHC

**Marker Colors**:
- 🟢 **Green**: Active PHCs (ongoing projects)
- 🔴 **Red**: Inactive PHCs (completed/paused)

**Evidence Photos**:
- Shows latest 5 photos from field auditors
- Navigate with Previous/Next buttons
- Displays:
  - Photo timestamp
  - Progress percentage (with progress bar)
  - Auditor notes
  - Geolocation of evidence

**Data Source**:
- `projects` table (geo_latitude, geo_longitude)
- `field_evidence` table (photo_url, timestamp, progress_percentage)

---

### 4️⃣ News & Policy Ticker Widget

**What it does**:
- Displays latest policy updates and news about Gujarat Health & NHM
- Automatically categorized by topic
- Cached for 24 hours for fast loading

**News Categories**:
- 🟣 **Policy**: Government policy announcements
- 🟢 **Budget**: Fund allocations and budget updates
- 🔵 **Infrastructure**: PHC construction and equipment
- 🟠 **Health**: Health initiatives and programs

**Features**:
- News cards with title, source, timestamp
- Thumbnail images for preview
- Relative timestamps ("2h ago", "1d ago")
- Expandable cards to read full description
- External link to original article
- Manual refresh button
- Cached for fast performance

**Data Source**: 
- Free News APIs (NewsData.io, RSS feeds)
- Cached in `news_cache` Supabase table
- Expires after 24 hours, auto-refreshes

---

### Bento Grid Responsive Layout

```
Desktop (1024px+):
┌──────────────────┬──────────────────┐
│ Financial        │ Weather Widget   │
│ Heartbeat (2col) │ (2col)          │
├──────────────────────────────────────┤
│ Field Vision Map (Full Width)        │
├──────────────────────────────────────┤
│ News & Policy Ticker (Full Width)    │
└──────────────────────────────────────┘

Mobile (< 1024px):
┌──────────────────┐
│ Financial Heart  │
├──────────────────┤
│ Weather Widget   │
├──────────────────┤
│ Field Vision Map │
├──────────────────┤
│ News Ticker      │
└──────────────────┘
```

---

### Setting Up Leaflet Maps (Required for Field Vision)

Add to `index.html` in `<head>`:

```html
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
```

Or install locally:

```bash
npm install leaflet
```

---

### Free APIs Used

| Widget | API | Auth | Rate Limit | Cost |
|--------|-----|------|-----------|------|
| Financial | Supabase | ✅ JWT | 1000s/mo | Included |
| Weather | OpenMeteo | ❌ None | 10,000/mo | **FREE** |
| Map | Leaflet + OSM | ❌ None | Unlimited | **FREE** |
| News | NewsData.io | ✅ Optional | 50/day free | **FREE** |

---

### Sample Data for Testing

Pre-configured district coordinates:
- **Rajkot**: 22.3039°N, 70.8022°E
- **Ahmedabad**: 23.0225°N, 72.5714°E
- **Surat**: 21.1458°N, 72.8342°E
- **Vadodara**: 22.3072°N, 73.1812°E
- **Jamnagar**: 22.4707°N, 70.0883°E
- **Bhavnagar**: 21.7645°N, 71.9520°E
- **Gandhinagar**: 23.2156°N, 72.6369°E
- **Anand**: 22.5646°N, 72.9289°E

More districts available in `ConstructionWeatherWidget.tsx`

### Environment Variables

Create `.env.local`:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your_anon_public_key_here
```

### Development

```bash
npm run dev
# Open http://localhost:5173
```

### Build

```bash
npm run build
npm run preview
```

## 👥 User Roles & Access Control

| Role | Dashboard | Admin Panel | Features |
|------|-----------|------------|----------|
| Viewer | ✅ | ❌ | Read-only access |
| Editor | ✅ | ❌ | Edit projects/districts |
| Admin | ✅ | ✅ | Full control |

### Registration
- New users automatically get **"viewer"** role
- Only database admins can assign admin role
- See `ADMIN_CREATION_GUIDE.md` for details

## 📖 Usage

### User Login
1. Visit `/` for regular user login
2. Sign up creates account with **viewer** role
3. Access to `/dashboard`

### Admin Login
1. Visit `/admin` or `/admin/login`
2. Admin credentials required
3. Access to `/admin/dashboard`

### Admin Features

**Projects Management** (`/admin/dashboard/projects`)
- Create, edit, delete projects
- Set project status
- Search and filter

**Districts Management** (`/admin/dashboard/districts`)
- Manage district information
- Population data
- Search and filter

**Users Management** (`/admin/dashboard/users`)
- View all users
- Add users with roles
- Edit/delete accounts

**System Settings** (`/admin/dashboard/settings`)
- Email notifications
- Data retention
- API keys
- Maintenance mode

## 🗄 Database Schema

### Profiles Table
```
profiles {
  id: UUID
  email: VARCHAR
  name: VARCHAR
  role: VARCHAR (viewer | editor | admin)
  status: VARCHAR (active | inactive)
  created_at: TIMESTAMP
  updated_at: TIMESTAMP
}
```

### Projects & Districts
- Projects: name, description, status, created_at
- Districts: name, state, population, created_at

## 🔧 Development Commands

```bash
npm run dev      # Start dev server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

## 📦 Deployment

### Vercel (Recommended)
1. Push to GitHub
2. Connect to Vercel
3. Add environment variables
4. Deploy

### Netlify
1. Connect GitHub repo
2. Build: `npm run build`
3. Publish: `dist`
4. Add environment variables

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| "supabaseKey is required" | Check `.env.local` and restart dev server |
| "Email not confirmed" | Disable confirmation in Supabase Settings |
| 404 Not Found | Verify routes in `App.tsx` |
| Admin panel access denied | User needs `admin` role in database |

## 🔐 Security

⚠️ Important:
- Never commit `.env.local`
- Keep API keys private
- Use Row Level Security
- Only admins modify database
- Update dependencies regularly

## 📞 Support

For issues:
1. Check `ADMIN_CREATION_GUIDE.md`
2. Review browser console errors
3. Check Supabase logs
4. Contact administrator

## 📝 Version

- **Version**: 1.0.0
- **Last Updated**: November 22, 2025
- **Status**: Active & Maintained
