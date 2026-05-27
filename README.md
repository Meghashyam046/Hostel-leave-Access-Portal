# Hostel Leave Approval Portal

A centralized full-stack management web application designed for student leave requests, warden reviews, and hostel administration tracking. This application features a real-time responsive dashboard, custom date processing, and an automated transactional email notification system powered by **Node.js**, **Express.js**, and **Nodemailer** using a secure **Gmail SMTP** server.

---

## 🚀 Core Features

-   **Centrally Managed Leave Flow**: Students can draft, submits, and track leave requests. Wardens can review (approve/reject/comment on) leaves instantly.
-   **Automated Email Notifications**: Employs **Nodemailer** to dispatch real-time email notifications directly to students' registered mailboxes whenever their leave request undergoes review (Approved or Rejected).
-   **Professional SMTP Pipeline**: Customized plain-text and beautiful HTML templates optimized for desktop and mobile clients.
-   **Formatted Transaction Logs**: Records internal dispatch logs detailing recipient addresses, subjects, timestamps, and reviewer comment histories.
-   **Sleek Adaptive Interface**: A responsive modern single-page dashboard built with React, styled in high-contrast Tailwind CSS, featuring subtle entry animations using `motion`.

---

## 🛠️ Tech Stack & Requirements

-   **Frontend**: React 19 (TypeScript), Tailwind CSS v4, Lucide Icons, `motion` (for elegant smooth micro-animations).
-   **Backend**: Node.js, Express.js (TypeScript served via `tsx` helper utilities).
-   **Bundling & Build Engine**: Vite (client-side assets compaction), `esbuild` (bundler to compile server logic into standalone CommonJS components inside `dist/`).
-   **Email Engine**: Nodemailer (Gmail SMTP integration).

---

## 📧 Automated Notification Specs

When a Hostel Warden submits their evaluation decision, the system automatically translates local states and sends a beautifully formatted email to the student:

### Approved Email
* **Subject**: `Leave Request Approved`
* **Plain Text Template**:
```text
Hello [Student Name],

Your hostel leave request has been approved by the warden.

Status: Approved
From Date: [DD-MM-YYYY]
To Date: [DD-MM-YYYY]
Timestamp: [Date, Time]

[Reviewer Comments if provided]

Regards,
Hostel Management
```

### Rejected Email
* **Subject**: `Leave Request Rejected`
* **Plain Text Template**:
```text
Hello [Student Name],

Your hostel leave request has been rejected by the warden.

Status: Rejected
From Date: [DD-MM-YYYY]
To Date: [DD-MM-YYYY]
Timestamp: [Date, Time]

[Reviewer Comments with warden's direct instructions]

Regards,
Hostel Management
```

---

## ⚙️ SMTP & Environment Setup

To ensure Nodemailer correctly routes emails through secure Google servers, provide the credentials in your local `.env` environment variables or within the platform configuration console.

### Sample `.env` Configuration:

```env
# Server URL mapping (Automatically determined on Cloud Run)
APP_URL="http://localhost:3000"

# Gmail/Custom SMTP Nodemailer configuration
SMTP_USER="shyambadisa@gmail.com"
SMTP_PASS="dhgi-zify-uels-kukp" # 16-character Gmail App Password
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=465
SMTP_FROM='"Hostel Leave Portal" <shyambadisa@gmail.com>'
```

> ⚠️ **Security Tip**: Gmail requires building an **App Password** from your Google Account settings (Security -> 2-Step Verification -> App Passwords) when choosing SMTP endpoints. Do not use your primary personal password for `SMTP_PASS`.

---

## 📂 Project Architecture

A quick glimpse into how the repository layout is structured:

-   `server.ts`: Houses Express API controllers, local mock database routers, Nodemailer email configuration logic, and Vite's development middleware.
-   `src/`: React frontend directory. Crucial components:
    -   `src/App.tsx`: Navigation wrappers, routing overlays, and application core states.
    -   `src/components/StudentDashboard.tsx`: Controls submit wizards, current leaves tables, and dynamic real-time **Notification Logs**.
    -   `src/components/WardenDashboard.tsx`: Interface panel for hostel wardens to review search requests, export tabular statistics (CSV), and log actions.
-   `package.json`: Configures scripts and core modular libraries (`nodemailer`, `express`, `vite`, `tsx`).
-   `vite.config.ts`: Configures the asset compilation pipeline.

---

## ⌨️ Commands and Scripts

To run, build, and deploy the application:

### Run Development Server
Spins up the Express web server using directory hot-reloading for code modifications:
```bash
npm run dev
```

### Production Build compilation
Runs the static compiler for HTML assets and packages `server.ts` through `esbuild`:
```bash
npm run build
```

### Start in Production
Launches the standalone bundled server on port `3000`:
```bash
npm run start
```

### Linter Checks
Runs TypeScript syntax compiler inspections:
```bash
npm run lint
```

---

## 🐙 How to Push this Project to GitHub

You have two powerful methods to push this project to your GitHub account:

### Method 1: The Quick One-Click Export (Recommended)
Within the **Google AI Studio Build** interface:
1. Look in the **top-right settings menu** of the AI Studio workspace.
2. Select the **Export to GitHub** or **Export to ZIP** option.
3. If you choose **Export to GitHub**, authorize your account, and the system will automatically create a brand new repository and push all files for you instantly.

### Method 2: Manual Terminal Push (Using Git CLI)
If you download the project code as a **ZIP** and extract it onto your local machine, run the following commands in your computer's terminal:

1. **Initialize Git repository**:
   ```bash
   git init
   ```
2. **Add all files to staging**:
   ```bash
   git add .
   ```
3. **Commit your changes**:
   ```bash
   git commit -m "Initial commit: Hostel Leave Approval Portal with SMTP integration"
   ```
4. **Create a new repository on [GitHub](https://github.com/new)**. Leave it empty (do not check "Initialize this repository with a README").
5. **Link and push to GitHub**:
   Copy the commands shown on your new GitHub repository page:
   ```bash
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git push -u origin main
   ```

---

## 🔌 Running Locally Step-by-Step

Follow these quick commands to spin up the portal on your development machine:

1. **Extract/Clone** the project and open the terminal inside the root directory.
2. **Install all required dependencies**:
   ```bash
   npm install
   ```
3. **Configure Environment Variables**:
   Create a `.env` file in the root folder (match the `.env.example` file setup):
   ```env
   SMTP_USER="your-email@gmail.com"
   SMTP_PASS="xxxx-xxxx-xxxx-xxxx" # Google App Password
   ```
4. **Launch the development experience**:
   ```bash
   npm run dev
   ```
5. **Open your browser** and navigate to:
   `http://localhost:3000`
