Hostel Leave Access Portal

A highly polished, serverless full-stack web application designed for student leave requests, warden reviews, and hostel administration tracking. This application has been fully backend to a Supabase-driven serverless architecture, featuring real-time direct database operations, Supabase Auth user management, and seamless deployment support (like Vercel).

## 🚀 Core Features

- Centrally Managed Leave Flow: Students can draft, modify, and track leave requests. Wardens can review (approve, reject, flag, or comment on) leaves in real-time.
- Direct Supabase Database Architecture: Reads and writes are dispatched directly from the client to public tables, securely managed.
- Supabase Auth Integration: Full sign-up and sign-in pipelines managing distinct roles: `student`, `warden`, and `admin` profiles.
- Sleek Adaptive Interface**: A modern single-page dashboard built with React and styled in high-contrast Tailwind CSS, featuring subtle micro-animations using `motion`.
- Analytical Supervisor Hub: Administrators have access to complete occupancy dashboards, bar charts tracking average leaves, and instant CSV data exports.

## 🛠️ Tech Stack & Requirements

-   **Frontend & Logic**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons, and `motion` (elegant, hardware-accelerated animations).
-   **Backend Integration**: Supabase JS Client (`@supabase/supabase-js` v2).
-   **Deployment Readiness**: Natively compatible with Vercel.

---

## 🔌 Database Schema Setup

To support full production operations, build your tables inside your Supabase Project. 

Simply open your Supabase SQL Editor and execute the commands defined in the `/schema.sql` file in this repository:

1.  Profiles (`users` table): Maps standard usernames, roll numbers, and hostel blocks to auth roles (`student`, `warden`, `admin`).
2.  Leaves (`leaves` table): Stores detailed leave records, formatted from/to dates, emergency contacts, parent approvals, and reviewer comments in a JSONB array.
3.  Logs (`notifications` table): Logs all transaction changes, acting as an audit trail.

*Refer to the `/schema.sql` file in this project root for the exact, ready-to-paste SQL commands.*

---

## ⚙️ Environment Configuration

To link the portal to your active Supabase backend, configure your environment variables.

Create a `.env` file in the root directory (or inject them as variables in your Vercel deployment panel):

```env
# Supabase Configuration
VITE_SUPABASE_URL=""
VITE_SUPABASE_ANON_KEY=""
```

If these keys are left empty, the application will run in local backup mode utilizing preloaded mock profiles and storage sandboxing.


## ⌨️ Scripts & Commands

To run, compile, and preview the application locally:

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
npm run dev
```

### 3. Build Production Target
Compiles static HTML/JS assets optimized for CDN distribution:
```bash
npm run build
```

