# 🎯 NHM Fund Monitor - Complete Setup & Troubleshooting Guide

## 📋 Quick Reference

| Issue | Solution | Status |
|-------|----------|--------|
| Sign-up shows "Email not confirmed" error | Disable email confirmation in Supabase settings | ✅ Documented |
| 400 Bad Request when accessing admin | Execute database migrations | ✅ Fixed |
| ERR_CONNECTION_REFUSED on localhost | Restart dev server with `npm run dev` | ✅ Tested |
| "invalid enum project_status" error | Use valid values: planned, ongoing, completed, delayed, suspended | ✅ Fixed |
| Tables don't exist in Supabase | Run migrations via CLI or SQL Editor | ✅ Guide provided |

---

## 🚀 Getting Started (Quick Start)

### 1. **Prerequisites**
```bash
Node.js 18+
npm or yarn
Git
Supabase account (free tier okay)
```

### 2. **Clone & Install**
```bash
git clone https://github.com/hm343/gujara-health-watch-main
cd gujarat-health-watch-main
npm install
```

### 3. **Environment Setup**
Create `.env.local`:
```dotenv
VITE_SUPABASE_URL=https://ovbnlduiswveubknpozt.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 4. **Start Dev Server**
```bash
npm run dev
```
Visits: `http://localhost:8080/`

### 5. **Setup Database**

**Option A: Using Supabase CLI (Recommended)**
```bash
npm install -g supabase
supabase login
supabase link --project-ref ovbnlduiswveubknpozt
supabase db push
```

**Option B: Using Supabase Web Console (Manual)**
1. Go to [app.supabase.com](https://app.supabase.com/)
2. Select project → SQL Editor
3. Copy & paste SQL from `SUPABASE_DATABASE_SETUP.md`
4. Click **Run**

### 6. **Configure Authentication**

Go to **Supabase Dashboard** → **Authentication** → **Providers** → **Email**:

**For Development** (Quick testing):
- Uncheck: "Confirm email"
- Click: **Save**

**For Production**:
- Keep "Confirm email" enabled
- Configure SMTP provider (Gmail, SendGrid, etc.)

### 7. **Create Admin User**

Option A: Database Direct (Fastest)
```sql
UPDATE auth.users 
SET role = 'admin' 
WHERE email = 'your-email@example.com';
```

Option B: Via App
1. Sign up at `/` with any email
2. Run the SQL above in Supabase
3. Reload and visit `/admin`

---

## 🔐 Authentication System

### Sign-Up Flow
```
User visits "/" → Sign-up tab → Enter email/password/name
→ Account created with role: "viewer"
→ Profile added to database
→ Redirected to /dashboard
```

### Admin Access Flow
```
Admin visits "/admin" → Enter credentials
→ System checks: role = 'admin'?
→ YES: Redirect to /admin/dashboard
→ NO: Show "Access Denied"
```

### Valid Roles
- `viewer` - Read-only access, can view dashboard
- `editor` - Can update projects and milestones
- `admin` - Full control, user management, system settings

---

## 📊 Project Management

### Valid Project Status Values
```
'planned'    → 🟡 Yellow - Pre-execution
'ongoing'    → 🔵 Blue   - In progress
'completed'  → 🟢 Green  - Finished
'delayed'    → 🔴 Red    - Behind schedule
'suspended'  → ⚫ Gray   - On hold
```

### Adding a Project

1. Navigate to `/admin/dashboard/projects`
2. Click **Add Project** button
3. Fill form:
   - **Project Name** (required)
   - **Description** (optional)
   - **Status** (select from dropdown)
   - **District** (optional)
   - **Start Date** (optional)
4. Click **Add Project**
5. Project appears in table below

### Editing/Deleting
- Click **Edit** icon (pencil) to modify
- Click **Delete** icon (trash) to remove

---

## 🗄️ Database Schema

### Main Tables

#### `profiles`
```sql
- id (UUID, FK from auth.users)
- email (TEXT)
- name (TEXT)
- role (user_role ENUM: admin, auditor, viewer, editor)
- district_id (UUID, optional)
- phone (TEXT)
- created_at, updated_at
```

#### `districts`
```sql
- id (UUID PK)
- name (TEXT UNIQUE)
- state (TEXT)
- population (INTEGER)
- code (TEXT)
- created_at
```

#### `projects`
```sql
- id (UUID PK)
- name (TEXT)
- description (TEXT)
- district_id (UUID FK)
- status (project_status ENUM)
- start_date, end_date (DATE)
- allocated_budget, spent_amount (DECIMAL)
- physical_progress (DECIMAL 0-100)
- created_at, updated_at
```

#### `allocations` (Mission Control)
```sql
- id (UUID PK)
- project_id (UUID FK)
- amount (DECIMAL)
- financial_year (TEXT)
- allocation_date (DATE)
```

#### `expenditures` (Mission Control)
```sql
- id (UUID PK)
- project_id (UUID FK)
- amount (DECIMAL)
- expense_date (DATE)
- description (TEXT)
```

---

## 🔧 Troubleshooting

### ❌ ERR_CONNECTION_REFUSED
**Problem**: App won't load, connection refused  
**Solution**:
```bash
# Kill any existing Node processes
Get-Process node | Stop-Process -Force

# Restart dev server
npm run dev

# Verify: http://localhost:8080/
```

### ❌ 400 Bad Request on `/projects` endpoint
**Problem**: POST request to Supabase fails with 400  
**Solution**: Execute database migrations:
```bash
supabase db push
# OR manually run SQL from SUPABASE_DATABASE_SETUP.md
```

### ❌ "Email not confirmed" error
**Problem**: Can't sign in after sign-up  
**Solution**: 
- For dev: Disable "Confirm email" in Supabase settings
- For prod: Click email confirmation link

### ❌ "invalid input value for enum project_status"
**Problem**: Can't add project - ENUM error  
**Solution**: Use only valid statuses:
```
✅ planned, ongoing, completed, delayed, suspended
❌ active, inactive (invalid)
```

### ❌ "table projects does not exist"
**Problem**: Database tables missing  
**Solution**: Run migrations
```bash
supabase db push
```

### ❌ Admin can't access `/admin/dashboard`
**Problem**: "Access Denied" message  
**Solution**: Update user role in database:
```sql
UPDATE auth.users 
SET role = 'admin' 
WHERE email = 'admin@example.com';
```

### ❌ CORS errors
**Problem**: API calls blocked  
**Solution**: Supabase CORS automatically configured for:
- `localhost:*`
- `127.0.0.1:*`
- Your deployed domain

---

## 📚 Key Documentation Files

| File | Purpose |
|------|---------|
| `README.md` | Main project documentation |
| `SUPABASE_SECURITY_GUIDE.md` | Email & auth configuration |
| `SUPABASE_DATABASE_SETUP.md` | Database migration guide |
| `PROJECT_STATUS_FIX.md` | ENUM value troubleshooting |
| `ADMIN_CREATION_GUIDE.md` | Admin user setup |
| `HACKATHON_DOCUMENTATION.md` | Full feature roadmap |
| `MISSION_CONTROL_GUIDE.md` | Dashboard widgets guide |

---

## 🌐 API Endpoints

### Authentication
```
POST /auth/v1/signup     - Create user account
POST /auth/v1/token      - Login
POST /auth/v1/logout     - Logout
GET  /auth/v1/user       - Get current user
```

### Projects
```
GET  /rest/v1/projects              - Fetch all projects
POST /rest/v1/projects              - Create project
PUT  /rest/v1/projects?id=eq.X      - Update project
DELETE /rest/v1/projects?id=eq.X    - Delete project
```

### Districts
```
GET  /rest/v1/districts             - Fetch all districts
POST /rest/v1/districts             - Create district
```

### Profiles
```
GET  /rest/v1/profiles              - Fetch user profiles
```

---

## 🧪 Testing Checklist

- [ ] **Sign-Up**: Create account at `/` with email/password
- [ ] **Sign-In**: Login at `/` with created credentials
- [ ] **Dashboard Access**: View `/dashboard` after login
- [ ] **Admin Access**: Visit `/admin` and see admin panel
- [ ] **Add Project**: Create project with status "Planned"
- [ ] **View Projects**: See project in table with correct status
- [ ] **Add District**: Create district from admin panel
- [ ] **Search**: Filter projects by name
- [ ] **Delete**: Remove a test project
- [ ] **User Management**: Add/edit/delete users (admin only)
- [ ] **Settings**: View system settings page

---

## 🚀 Deployment

### Vercel (Recommended for Frontend)
```bash
npm install -g vercel
vercel link
vercel deploy
```

### Netlify
```bash
npm run build
# Connect to Netlify and deploy dist/ folder
```

### Docker
```bash
docker build -t nhm-monitor .
docker run -p 3000:3000 nhm-monitor
```

---

## 📞 Support

| Issue | Contact |
|-------|---------|
| Supabase errors | [Supabase Docs](https://supabase.com/docs) |
| React issues | [React Docs](https://react.dev) |
| Vite errors | [Vite Docs](https://vitejs.dev) |
| Project specific | Check GitHub issues |

---

## 📝 Contributing

1. Create feature branch: `git checkout -b feature/your-feature`
2. Make changes and commit: `git commit -m "Add feature"`
3. Push: `git push origin feature/your-feature`
4. Create Pull Request

---

## 📄 License

MIT License - See LICENSE file for details

---

**Last Updated**: November 22, 2025  
**Version**: 1.0.0  
**Status**: Production Ready ✅
