# Admin Creation Guide

## How New Users Are Registered

When someone signs up through the application:
- ✅ They are automatically assigned the **"viewer"** role
- ✅ They can access the regular `/dashboard`
- ❌ They CANNOT access the admin panel at `/admin`

## How to Create an Admin User

### Method 1: Direct Database Edit (Recommended)

1. Go to **Supabase Dashboard** → Your Project
2. Navigate to **SQL Editor** or **Table Editor**
3. Find the `profiles` table
4. Locate the user record you want to make admin
5. Change the `role` column value from `"viewer"` to `"admin"`

### Method 2: Using SQL Query

Run this SQL query in Supabase SQL Editor:

```sql
UPDATE profiles
SET role = 'admin'
WHERE email = 'user@example.com';
```

Replace `user@example.com` with the actual email address.

### Method 3: Create Admin User Directly

Insert a new admin user directly in the profiles table:

```sql
INSERT INTO profiles (id, email, name, role, status)
VALUES (
  'user-id-here',
  'admin@example.com',
  'Admin User',
  'admin',
  'active'
);
```

## User Roles & Access

| Role | Access | Can Manage |
|------|--------|-----------|
| **viewer** | Regular Dashboard | Can only view data |
| **editor** | Regular Dashboard | Can edit projects/districts |
| **admin** | `/admin` Panel | Everything (Users, Projects, Districts, Settings) |

## Verify Admin Status

After updating a user's role to "admin":
1. User should log out and log back in
2. Then visit `/admin` or `/admin/login`
3. They should now have full admin access

## Important Notes

⚠️ **Security**: Only update the database directly if you are the system administrator
⚠️ **Role Change**: Users will see their new role after they log out and log back in
⚠️ **Default**: All new registrations are created with `role = 'viewer'`
