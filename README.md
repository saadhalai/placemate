# Placement Pro (PlacMate) — Student Placement & Career Management Portal

**Placement Pro (PlacMate)** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application built for college students (including MCA students) to manage their placement profile, explore jobs and internships, submit and track applications, save opportunities, and access placement preparation resources.

---

## Table of Contents

1. [Project Objectives](#project-objectives)
2. [Key Features](#key-features)
3. [Technology Stack](#technology-stack)
4. [MERN Architecture](#mern-architecture)
5. [Folder Structure](#folder-structure)
6. [MongoDB Atlas Setup Guide](#mongodb-atlas-setup-guide)
7. [Environment Variable Setup](#environment-variable-setup)
8. [Installation & Running the Application](#installation--running-the-application)
9. [Database Seeding Instructions](#database-seeding-instructions)
10. [Testing Instructions](#testing-instructions)
11. [API Endpoints Reference](#api-endpoints-reference)
12. [Troubleshooting Common Errors](#troubleshooting-common-errors)

---

## Project Objectives

- Provide students with a centralized, modern SaaS-style placement portal.
- Replace scattered spreadsheets and notices with structured opportunity search, filtering, and eligibility checks.
- Enable persistent student profile management with technical skills, academic records, and PDF resume uploads.
- Implement real-world full-stack authentication using JWT stored in secure HTTP-only cookies.

---

## Key Features

- **Secure Student Authentication (`/signup`, `/signin`):**
  - Input validation on both client and server.
  - Duplicate email prevention and bcrypt password hashing.
  - JWT authentication using HTTP-only cookies so sessions persist across browser refreshes.
  - Protected frontend routes and protected backend API endpoints.
- **Student Dashboard (`/dashboard`):**
  - Dynamic welcome header with current date and profile completion shortcut.
  - Live MongoDB statistics: Total Available Jobs, Total Applications, Shortlisted Applications, and Saved Jobs.
  - Personalized **Recommended Opportunities** ranked by student skills, preferred role, location, and work mode.
  - **My Application Overview** showing recent applications and status (`Applied`, `Under Review`, `Shortlisted`, `Rejected`).
  - Interactive **Placement Preparation Resources** (Aptitude, Technical Interview, HR Questions, Resume Tips, Communication Skills).
- **Jobs & Internships (`/opportunities`):**
  - Search by job title, company name, or skill.
  - Filter by opportunity type (`Full-Time`, `Internship`), location, work mode (`On-site`, `Remote`, `Hybrid`), and minimum package.
  - Sort by `Latest` or `Relevant to Profile`, with backend pagination.
  - Detailed modal showing description, company info, responsibilities, required skills (highlighting skills you already have), eligibility criteria, and deadline.
  - Save / remove bookmarked jobs and apply with automatic CGPA eligibility checks and duplicate-application prevention.
  - Dedicated **Saved Jobs** and **My Applications** tabs.
- **My Profile (`/profile`):**
  - Edit Personal Information, Academic Information (College, Degree, Semester, Graduation Year, CGPA, Previous Qualification), and Career Preferences.
  - Add custom skills or select quick skill suggestions, and remove skills anytime.
  - Upload optional profile picture (JPG/PNG/WEBP, max 2 MB).
  - Upload, download, replace, and remove PDF resume (max 5 MB) via Multer.
  - Dynamic **Profile Completion Percentage** bar with a live list of missing fields.

> **Note on Demo Data:** Opportunities seeded into MongoDB are clearly labeled as demo/sample listings for academic demonstration and placement portal testing, rather than live external vacancies.

---

## Technology Stack

### Frontend
- **React.js 18** + **Vite** (JavaScript)
- **Tailwind CSS** (Deep Navy, Royal Blue, Soft Cyan SaaS theme)
- **React Router DOM v6**
- **Axios** (configured with `withCredentials: true` for HTTP-only cookies)
- **Lucide React** (icons)
- **React Toastify** (toast notifications)

### Backend
- **Node.js** & **Express.js**
- **MongoDB Atlas** & **Mongoose**
- **JWT (`jsonwebtoken`)** & **`cookie-parser`**
- **bcrypt.js** (password hashing)
- **Multer** (file uploads for PDF resumes and avatars)
- **Helmet**, **CORS**, **express-rate-limit**, **validator** (security & input validation)

---

## MERN Architecture

1. **React Frontend (`client/`):** Renders pages, forms, modals, and dashboard charts/cards. Communicates with the backend via Axios over REST APIs with credentials enabled.
2. **Express + Node.js REST API (`server/`):** Validates inputs, verifies JWT cookies in `authMiddleware.js`, enforces rate limits and security headers, handles file uploads via Multer, and executes business logic in controllers.
3. **MongoDB Atlas (`Mongoose` models):** Persists `users`, `jobs`, `applications`, and `savedjobs` collections with unique indexes to prevent duplicate accounts, duplicate applications, and duplicate saved jobs.

---

## Folder Structure

```text
Placemate/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/       # CompanyBadge, ConfirmDialog, JobCard, JobDetailsModal, PrepResourceModal, ProtectedRoute, PublicRoute, SkeletonCard, StatusBadge
│   │   ├── context/          # AuthContext.jsx
│   │   ├── hooks/            # useAuth.js
│   │   ├── layouts/          # DashboardLayout.jsx (sidebar + topbar)
│   │   ├── pages/            # SignUpPage, SignInPage, DashboardPage, OpportunitiesPage, ProfilePage
│   │   ├── services/         # api.js (Axios instance)
│   │   ├── utils/            # formatters.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── server/
│   ├── config/
│   │   └── db.js             # MongoDB Atlas connection helper
│   ├── controllers/          # auth, profile, job, application, savedJob, dashboard
│   ├── middleware/           # authMiddleware, uploadMiddleware, errorMiddleware
│   ├── models/               # User, Job, Application, SavedJob
│   ├── routes/               # Express route modules
│   ├── seed/
│   │   ├── seedData.js       # Reusable demo job/internship records
│   │   └── seedJobs.js       # Standalone CLI seed script
│   ├── tests/
│   │   └── api.test.js       # End-to-end backend API integration tests
│   ├── uploads/
│   │   ├── avatars/
│   │   └── resumes/
│   ├── utils/                # jwt.js, profileUtils.js, jobMatching.js
│   ├── .env.example
│   ├── app.js                # Express app configuration
│   ├── package.json
│   └── server.js             # Entry point (connects DB, seeds if empty, starts server)
├── .gitignore
└── README.md
```

---

## MongoDB Atlas Setup Guide

Follow these steps to create a free MongoDB Atlas database for your project:

1. Visit [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas) and create a free account (or sign in).
2. Click **Build a Database** and choose the **M0 Free** tier. Select a nearby region and click **Create Deployment**.
3. Under **Database Access**, create a database user with a username and a strong password (save these securely; avoid special characters like `@` or `:` in the password, or URL-encode them).
4. Under **Network Access**, click **Add IP Address** and select **Add Current IP Address** (or **Allow Access from Anywhere** `0.0.0.0/0` for college lab/testing convenience).
5. Go back to **Database** -> click **Connect** -> choose **Drivers** (Node.js) and copy your connection string. It looks like:
   ```text
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/placement_pro?retryWrites=true&w=majority&appName=Cluster0
   ```
6. Replace `<username>` and `<password>` with your database user's credentials and include `/placement_pro` before the `?`.

---

## Environment Variable Setup

### 1. Backend Environment (`server/.env`)

Create `server/.env` by copying `server/.env.example`:

```env
PORT=5000
MONGODB_URI=mongodb+srv://your_username:your_password@your_cluster.mongodb.net/placement_pro?retryWrites=true&w=majority&appName=Cluster0
JWT_SECRET=enter_a_long_random_secret_string_at_least_32_characters
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

> Never commit `.env` files or hardcode MongoDB Atlas credentials into source files.

### 2. Frontend Environment (`client/.env`)

Create `client/.env` by copying `client/.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Installation & Running the Application

Open two terminals (one for Backend, one for Frontend):

### 1. Install Dependencies

```bash
# Install backend packages
cd server
npm install

# Install frontend packages (in a second terminal or after cd ../client)
cd ../client
npm install
```

### 2. Start the Backend Server

```bash
cd server
npm run dev
```
*(Use `npm start` for non-watch mode. When connected to MongoDB Atlas, the server runs on `http://localhost:5000` and automatically seeds demo jobs if the `jobs` collection is empty.)*

### 3. Start the Frontend Application

```bash
cd client
npm run dev
```
*(Opens the Vite React app at `http://localhost:5173`.)*

---

## Database Seeding Instructions

The backend automatically seeds 12 realistic demo jobs and internships on startup if your database has zero jobs. You can also run the seed script manually:

```bash
cd server

# Seed only if jobs collection is empty
npm run seed

# Or reset and re-seed demo listings
node seed/seedJobs.js --reset
```

---

## Testing Instructions

### Automated Backend Integration Tests
The backend includes an end-to-end API test suite (`server/tests/api.test.js`) covering authentication, HTTP-only cookies, protected routes, job filtering/sorting/pagination, saving/unsaving, CGPA eligibility, duplicate application prevention, profile updates, PDF resume upload/download/delete, and logout:

```bash
cd server
npm test
```

### Frontend Build & Lint Verification

```bash
cd client
npm run lint
npm run build
```

---

## API Endpoints Reference

| Category | Method | Endpoint | Description |
| --- | --- | --- | --- |
| Auth | `POST` | `/api/auth/signup` | Register a new student account |
| Auth | `POST` | `/api/auth/signin` | Authenticate & set HTTP-only JWT cookie |
| Auth | `POST` | `/api/auth/logout` | Clear authentication cookie |
| Auth | `GET` | `/api/auth/me` | Get currently authenticated student |
| Profile | `GET` | `/api/profile` | Get student profile & completion % |
| Profile | `PUT` | `/api/profile` | Update personal, academic, skills, preferences |
| Profile | `POST` | `/api/profile/resume` | Upload PDF resume (Multer) |
| Profile | `GET` | `/api/profile/resume/download` | Download uploaded PDF resume |
| Profile | `DELETE` | `/api/profile/resume` | Remove uploaded resume |
| Profile | `POST` | `/api/profile/avatar` | Upload profile picture |
| Jobs | `GET` | `/api/jobs` | List jobs with search, filters, sort & pagination |
| Jobs | `GET` | `/api/jobs/:id` | Get full details of a single job |
| Applications | `POST` | `/api/applications/:jobId` | Apply to a job (checks CGPA & duplicates) |
| Applications | `GET` | `/api/applications/my` | Get student's application history |
| Applications | `GET` | `/api/applications/stats` | Get application counts by status |
| Saved Jobs | `GET` | `/api/saved-jobs` | Get student's saved jobs |
| Saved Jobs | `POST` | `/api/saved-jobs/:jobId` | Save a job |
| Saved Jobs | `DELETE` | `/api/saved-jobs/:jobId` | Remove a saved job |
| Dashboard | `GET` | `/api/dashboard/stats` | Get live job, application, shortlist & saved counts |
| Dashboard | `GET` | `/api/dashboard/recent-applications` | Get latest 5 applications |
| Dashboard | `GET` | `/api/dashboard/recommendations` | Get personalized recommended opportunities |

---

## Troubleshooting Common Errors

- **`MongoDB connection error: MONGODB_URI is missing`:** Ensure you created `server/.env` from `server/.env.example` and replaced `<username>`, `<password>`, and `<cluster-url>` with your real Atlas credentials.
- **`MongoServerSelectionError` / IP Whitelist Error:** In MongoDB Atlas -> **Network Access**, add your current IP address (or `0.0.0.0/0` for development).
- **CORS or Cookie Not Persisting on Refresh:** Make sure `CLIENT_URL` in `server/.env` matches the exact URL of the frontend (`http://localhost:5173`) and `VITE_API_URL` in `client/.env` points to `http://localhost:5000/api`.
- **PDF Upload Rejected:** Only `.pdf` files under 5 MB are accepted. Ensure the file has a `.pdf` extension and `application/pdf` MIME type.
