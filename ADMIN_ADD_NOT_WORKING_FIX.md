# 🔴 Admin Panel "Add" Button Not Working - Diagnostics

## Quick Diagnosis

### Step 1: Check Browser Console for Errors

1. Open your browser (F12 or Ctrl+Shift+I)
2. Go to **Console** tab
3. Try to add a project/district
4. Look for errors - note them down

Common errors:

```
401 Unauthorized - Authentication failed
403 Forbidden - RLS policy denied access
```

---

### Step 2: Run These SQL Queries in Supabase

Go to **Supabase Dashboard** → **SQL Editor** and run each:

#### Query 1: Check if Projects Table Exists
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name = 'projects';
```

**Expected:** Should return 1 row with `projects`

---

#### Query 2: Check RLS Policies on Projects
```sql
SELECT policyname, permissive, roles, qual, with_check
FROM pg_policies 
WHERE tablename = 'projects';
```

**Expected:** Should show policies that allow INSERT

---

#### Query 3: Test INSERT Permission
```sql
-- Try inserting a test project
INSERT INTO public.projects (name, status)
VALUES ('Test Project', 'planned')
RETURNING id, name, status, created_at;
```

**If ERROR:** Note the error message
**If SUCCESS:** Your database is fine, issue is in RLS

---

#### Query 4: Check Your User Role
```sql
SELECT id, email, role, status 
FROM public.profiles 
WHERE email = 'your-email@example.com';
```

**Expected:** Should show `role = 'admin'`

---

### Step 3: Check RLS Policies

```sql
-- View ALL policies on projects table
SELECT * FROM pg_policies WHERE tablename = 'projects';

-- View ALL policies on districts table
SELECT * FROM pg_policies WHERE tablename = 'districts';
```

**Expected Output:**
```
policyname | table | PERMISSIVE | roles | command
"Anyone can view projects" | projects | PERMISSIVE | {public} | SELECT
"Admins can manage projects" | projects | PERMISSIVE | {admin} | ALL
```

---

## ✅ Fix: Update RLS Policies

If policies are missing, run this SQL:

```sql
-- ============================================================
-- FIX: Create Missing RLS Policies
-- ============================================================

-- For PROJECTS table
DROP POLICY IF EXISTS "Anyone can view projects" ON public.projects;
CREATE POLICY "Anyone can view projects" 
ON public.projects 
FOR SELECT 
USING (true);

DROP POLICY IF EXISTS "Admins can manage projects" ON public.projects;
CREATE POLICY "Admins can manage projects" 
ON public.projects 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
  )
);

-- For DISTRICTS table
DROP POLICY IF EXISTS "Anyone can view districts" ON public.districts;
CREATE POLICY "Anyone can view districts" 
ON public.districts 
FOR SELECT 
USING (true);

DROP POLICY IF EXISTS "Admins can manage districts" ON public.districts;
CREATE POLICY "Admins can manage districts" 
ON public.districts 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
  )
);
```

---

## 🐛 Common Error Messages & Solutions

### Error: `401 Unauthorized`
**Cause:** Not logged in  
**Solution:** Log in first

### Error: `403 Forbidden`
**Cause:** RLS policy denying access  
**Solution:** Check if user has `admin` role in profiles table

### Error: `new row violates row-level security policy`
**Cause:** RLS policy issue  
**Solution:** Run the RLS policy fix SQL above

### Error: `relation "projects" does not exist`
**Cause:** Table doesn't exist  
**Solution:** Run migrations: `supabase db push`

### Error: `duplicate key value violates unique constraint`
**Cause:** Trying to add duplicate record  
**Solution:** Use different name/value

---

## 🔧 Complete Database Reset (If All Else Fails)

⚠️ **WARNING: This deletes all data!**

```sql
-- Drop all tables
DROP TABLE IF EXISTS public.projects CASCADE;
DROP TABLE IF EXISTS public.districts CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- Recreate from scratch
-- Run the SQL from: supabase/setup_admin_panel.sql
```

---

## 📋 Step-by-Step Fix Guide

### For Projects Not Adding:

1. **Verify logged in as admin:**
   ```javascript
   // Browser console
   supabase.auth.getSession().then(({ data }) => {
     console.log('Session user:', data.session?.user.email);
   });
   
   supabase
     .from('profiles')
     .select('role')
     .single()
     .then(({ data, error }) => {
       console.log('User role:', data?.role);
       console.log('Is admin:', data?.role === 'admin');
     });
   ```

2. **Check RLS policies exist:**
   ```sql
   SELECT policyname FROM pg_policies WHERE tablename = 'projects';
   ```

3. **Test manual insert:**
   ```sql
   INSERT INTO public.projects (name, status) 
   VALUES ('Manual Test', 'planned') 
   RETURNING *;
   ```

4. **If manual insert works but UI doesn't:**
   - Check browser DevTools Network tab
   - Look for failed API requests
   - Check the error response body

5. **Clear browser cache:**
   - Press Ctrl+Shift+Delete
   - Clear "All time"
   - Reload page

---

## ✅ Working Config Checklist

- [ ] `projects` table exists in Supabase
- [ ] `districts` table exists
- [ ] `profiles` table exists
- [ ] RLS enabled on all 3 tables
- [ ] Admin INSERT policy exists on projects
- [ ] Admin INSERT policy exists on districts
- [ ] Current user has `admin` role
- [ ] Current user email is in profiles table
- [ ] Browser DevTools shows no console errors
- [ ] Network tab shows successful POST requests

---

## 🚀 If Still Not Working

Run this complete SQL to fix everything:

```sql
-- Copy entire supabase/setup_admin_panel.sql file
-- and run it in SQL Editor
```

Then:
1. Clear browser cache (Ctrl+Shift+Del)
2. Reload page (Ctrl+F5)
3. Log out and log back in
4. Try adding a project again

---

**Last Updated:** November 22, 2025
