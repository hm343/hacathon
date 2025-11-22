# 🔴 Admin Panel Troubleshooting Guide

## Common Issues & Solutions

### ❌ Issue 1: "Access Denied" when trying to access admin panel

**Symptoms:**
- Can log in to regular dashboard
- `/admin` shows login form but rejects credentials
- Message: "Admin access only"

**Causes:**
1. User account doesn't have `admin` role
2. Profile record missing in database
3. Session not loading properly

**Solutions:**

#### Solution A: Make yourself an admin (via Database)

1. **Get your user ID:**
   - Sign in to regular dashboard
   - Open browser DevTools → Console
   - Run: `localStorage.getItem('supabase.auth.token')`
   - Decode the JWT to find your user ID, OR
   - Check Supabase Dashboard → Authentication → Users

2. **Update your role to admin:**
   
   Go to **Supabase Dashboard** → **SQL Editor** → Run:
   ```sql
   UPDATE auth.users 
   SET role = 'admin' 
   WHERE email = 'your-email@example.com';
   ```

3. **OR update profiles table directly:**
   ```sql
   UPDATE public.profiles 
   SET role = 'admin' 
   WHERE email = 'your-email@example.com';
   ```

4. **Verify the change:**
   ```sql
   SELECT id, email, role FROM public.profiles 
   WHERE email = 'your-email@example.com';
   ```

5. **Reload browser and try logging in again**

#### Solution B: Create a new admin user (via SQL)

```sql
-- 1. Create user via auth
INSERT INTO auth.users (
  id, 
  email, 
  encrypted_password, 
  email_confirmed_at, 
  raw_app_meta_data, 
  raw_user_meta_data
) VALUES (
  gen_random_uuid(),
  'admin@nhm.local',
  crypt('AdminPassword123', gen_salt('bf')),
  NOW(),
  '{"provider":"email","providers":["email"]}',
  '{"name":"Admin User"}'
);

-- 2. Create corresponding profile with admin role
INSERT INTO public.profiles (
  id,
  email,
  name,
  role,
  status
) SELECT 
  id,
  email,
  'Admin User',
  'admin',
  'active'
FROM auth.users 
WHERE email = 'admin@nhm.local';

-- 3. Verify
SELECT id, email, role FROM public.profiles WHERE email = 'admin@nhm.local';
```

Then login with:
- **Email:** `admin@nhm.local`
- **Password:** `AdminPassword123`

---

### ❌ Issue 2: "Could not verify admin status" error

**Symptoms:**
- Login fails even with correct credentials
- Error mentions profile lookup failed

**Causes:**
1. `profiles` table doesn't exist
2. User record exists in `auth.users` but not in `profiles`
3. RLS policy blocking profile lookup

**Solutions:**

#### Check if profiles table exists:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name = 'profiles';
```

If NOT found, create it:

```sql
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT,
  role TEXT NOT NULL DEFAULT 'viewer',
  status TEXT DEFAULT 'active',
  phone TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view all profiles" 
ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Users can update own profile" 
ON public.profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" 
ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
```

#### Create profile for existing user:

```sql
INSERT INTO public.profiles (id, email, name, role)
SELECT id, email, email, 'admin'
FROM auth.users
WHERE email = 'your-email@example.com'
AND NOT EXISTS (
  SELECT 1 FROM public.profiles WHERE id = auth.users.id
);
```

---

### ❌ Issue 3: Infinite redirect loop between `/admin` and `/admin/login`

**Symptoms:**
- Keeps redirecting between pages
- Can't access any admin page
- No clear error message

**Causes:**
1. Session not persisting
2. Auth state not updating properly
3. Role verification failing silently

**Solutions:**

1. **Clear session storage:**
   ```javascript
   // Run in browser console
   localStorage.clear();
   sessionStorage.clear();
   // Reload page
   location.reload();
   ```

2. **Check auth state in console:**
   ```javascript
   // Check if session exists
   const { data: { session } } = await supabase.auth.getSession();
   console.log('Session:', session);
   console.log('User ID:', session?.user.id);
   console.log('User Email:', session?.user.email);
   ```

3. **Check if profile exists:**
   ```javascript
   // In browser console (after supabase is loaded)
   const profile = await supabase
     .from('profiles')
     .select('*')
     .single();
   console.log('Profile:', profile);
   ```

---

### ❌ Issue 4: Can't login to admin panel - "Invalid credentials"

**Symptoms:**
- Email/password rejected at admin login
- Works fine at regular login
- Message: "Invalid credentials"

**Causes:**
1. Typo in email/password
2. User doesn't exist
3. Account not activated

**Solutions:**

1. **Verify user exists in Supabase:**
   ```sql
   SELECT id, email, email_confirmed_at 
   FROM auth.users 
   WHERE email = 'your-email@example.com';
   ```

2. **Verify profile has admin role:**
   ```sql
   SELECT id, email, role 
   FROM public.profiles 
   WHERE email = 'your-email@example.com';
   ```

3. **Check if email is confirmed:**
   - If `email_confirmed_at` is NULL, confirm it:
   ```sql
   UPDATE auth.users 
   SET email_confirmed_at = NOW() 
   WHERE email = 'your-email@example.com';
   ```

4. **Reset password (if forgotten):**
   - Use regular login page sign-in recovery
   - Or update in Supabase with:
   ```sql
   UPDATE auth.users 
   SET encrypted_password = crypt('NewPassword123', gen_salt('bf'))
   WHERE email = 'your-email@example.com';
   ```

---

### ❌ Issue 5: Admin panel loads but shows "Loading..." forever

**Symptoms:**
- Page appears but never shows content
- Spinner keeps spinning
- No errors in console

**Causes:**
1. Database query hanging
2. RLS policy blocking queries
3. Missing data needed for render

**Solutions:**

1. **Check RLS policies:**
   ```sql
   -- View all policies on profiles table
   SELECT * FROM pg_policies 
   WHERE tablename = 'profiles';
   ```

2. **Test database access:**
   ```javascript
   // In console
   const { data, error } = await supabase
     .from('profiles')
     .select('*')
     .limit(1);
   console.log('Data:', data);
   console.log('Error:', error);
   ```

3. **Check browser DevTools:**
   - Open Network tab
   - Look for failed API calls
   - Check for CORS errors

---

## ✅ Complete Admin Setup Checklist

Run these SQL commands to set up admin from scratch:

```sql
-- 1. Create profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'viewer',
  status TEXT DEFAULT 'active',
  phone TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 3. Create RLS policies
DROP POLICY IF EXISTS "Users can view all profiles" ON public.profiles;
CREATE POLICY "Users can view all profiles" 
ON public.profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" 
ON public.profiles FOR UPDATE USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" 
ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- 4. Create an admin user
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
  crypt('AdminPassword123', gen_salt('bf')),
  NOW(),
  '{"provider":"email","providers":["email"]}',
  '{"name":"System Admin"}',
  NOW(),
  NOW()
) ON CONFLICT (email) DO NOTHING;

-- 5. Create profile for admin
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

-- 6. Verify setup
SELECT 
  p.email,
  p.name,
  p.role,
  p.status,
  au.email_confirmed_at
FROM public.profiles p
JOIN auth.users au ON p.id = au.id
WHERE p.email = 'admin@nhm.local';
```

**Login with:**
- Email: `admin@nhm.local`
- Password: `AdminPassword123`

---

## 🔧 Admin Panel URL Structure

| URL | Purpose | Requirements |
|-----|---------|--------------|
| `/admin` | Admin login page | Anyone (shows login form) |
| `/admin/login` | Admin login (alternate) | Anyone (shows login form) |
| `/admin/dashboard` | Admin main dashboard | Must be admin role |
| `/admin/dashboard/projects` | Manage projects | Must be admin role |
| `/admin/dashboard/districts` | Manage districts | Must be admin role |
| `/admin/dashboard/users` | Manage users | Must be admin role |
| `/admin/dashboard/settings` | System settings | Must be admin role |

---

## 🐛 Debug Commands (Browser Console)

```javascript
// Check current session
supabase.auth.getSession().then(({ data }) => {
  console.log('Session User:', data.session?.user);
  console.log('User Email:', data.session?.user.email);
  console.log('User ID:', data.session?.user.id);
});

// Check user profile
supabase
  .from('profiles')
  .select('*')
  .single()
  .then(({ data, error }) => {
    console.log('Profile:', data);
    console.log('Error:', error);
  });

// Check admin access
supabase
  .from('profiles')
  .select('role')
  .single()
  .then(({ data, error }) => {
    console.log('User Role:', data?.role);
    console.log('Is Admin:', data?.role === 'admin');
  });
```

---

**Last Updated**: November 22, 2025  
**Version**: 1.0.0
