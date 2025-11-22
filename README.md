# NHM Fund Monitor - Gujarat Health Infrastructure Project

A comprehensive web application for monitoring and managing health infrastructure projects across Gujarat districts. Built with React, TypeScript, Tailwind CSS, and Supabase.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Setup & Installation](#setup--installation)
- [Environment Variables](#environment-variables)
- [User Roles & Access Control](#user-roles--access-control)
- [Usage Guide](#usage-guide)
- [Admin Panel](#admin-panel)
- [Database Schema](#database-schema)
- [Development](#development)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

## 🎯 Overview

NHM Fund Monitor is a centralized platform for:
- Monitoring health infrastructure projects
- Managing district-wise data
- Tracking anomalies and alerts
- User and permission management
- System administration and configuration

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

## 📁 Project Structure

```
src/
├── components/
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
```

## 🚀 Quick Start

### Installation

```bash
# Clone repository
git clone <repository-url>
cd gujarat-health-watch-main

# Install dependencies
npm install

# Setup environment variables
# Create .env.local with Supabase credentials
```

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
