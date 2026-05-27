-- HOSTEL LEAVE APPROVAL PORTAL - DATABASE SCHEMA
-- Copy and paste the following SQL commands into your Supabase SQL Editor to bootstrap your database.

-- =========================================================================
-- 1. Create PUBLIC.USERS Profile Table
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.users (
  id TEXT PRIMARY KEY, -- Supports both Supabase Auth UUID strings and legacy/custom IDs
  username TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('student', 'warden', 'admin')),
  email TEXT UNIQUE NOT NULL,
  roll_number TEXT,
  hostel_block TEXT,
  parent_contact TEXT,
  emergency_contact TEXT,
  destination_address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS) on users profiles
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Create Permissive Policies to allow secure direct database read/write access
CREATE POLICY "Enable read access for all profiles" ON public.users 
  FOR SELECT USING (true);

CREATE POLICY "Enable insert/update access for profiles" ON public.users 
  FOR ALL USING (true) WITH CHECK (true);


-- =========================================================================
-- 2. Create PUBLIC.LEAVES Table for Leave Request CRUD Operations
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.leaves (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  student_name TEXT NOT NULL,
  roll_number TEXT NOT NULL,
  hostel_block TEXT NOT NULL,
  leave_reason TEXT NOT NULL,
  from_date TEXT NOT NULL,
  to_date TEXT NOT NULL,
  parent_contact TEXT NOT NULL,
  destination_address TEXT NOT NULL,
  emergency_contact TEXT NOT NULL,
  status TEXT DEFAULT 'pending' NOT NULL CHECK (status IN ('pending', 'in_review', 'approved', 'rejected', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  duration_days INTEGER NOT NULL,
  reviewed_by_name TEXT,
  reviewed_by_id TEXT,
  review_comments JSONB DEFAULT '[]'::jsonb NOT NULL,
  emergency_alert BOOLEAN DEFAULT false NOT NULL
);

-- Enable Row Level Security (RLS) on leaves
ALTER TABLE public.leaves ENABLE ROW LEVEL SECURITY;

-- Create Policies to authorize student, warden, and admin access
CREATE POLICY "Enable full access to leaves table" ON public.leaves 
  FOR ALL USING (true) WITH CHECK (true);


-- =========================================================================
-- 3. Create PUBLIC.NOTIFICATIONS Table for Outing Logs and Notification Logs
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.notifications (
  id TEXT PRIMARY KEY,
  leave_id TEXT NOT NULL,
  student_id TEXT NOT NULL,
  student_name TEXT NOT NULL,
  student_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  status TEXT NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  comment TEXT
);

-- Enable Row Level Security (RLS) on notifications
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Create Policies for notifications
CREATE POLICY "Enable full access to notifications table" ON public.notifications 
  FOR ALL USING (true) WITH CHECK (true);
