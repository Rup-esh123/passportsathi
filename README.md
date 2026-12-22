# Passport Sathi — Passport Automation System

> **Modern, full-stack passport application and workflow management platform.**

Passport Sathi is a full-stack web application engineered to digitize citizen passport application services and administrative verification workflows. It provides a guided, state-machine driven process connecting citizens, verification officers, and system administrators on a single platform.

> **Privacy & Security Notice:** This project is an academic prototype developed for demonstration and educational purposes. Do not upload real identity documents, passport scans, or sensitive personal data to publicly accessible demo deployments. Use synthetic test data during demonstrations.

---

## Project Status

> **Status: Deployment-Ready Prototype / Academic Demonstration**

- This application is an **academic demonstration prototype**.
- It simulates passport application workflows, document verification, appointment handling, and application tracking.
- It **does not** connect to official government passport databases (such as Passport Seva or national identity registries).
- It **does not** perform real police or background checks.
- It **does not** issue legally recognized passports or official travel documents.

---

## Table of Contents

- [Overview](#overview)
- [Quick Start](#quick-start)
- [Key Features](#key-features)
- [User Roles](#user-roles)
- [System Workflow](#system-workflow)
- [Technology Stack](#technology-stack)
- [Project Architecture](#project-architecture)
- [System Architecture](#system-architecture)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
- [Environment Variables](#environment-variables)
- [Local Development](#local-development)
- [Demo Credentials](#demo-credentials)
- [Production Build & Run](#production-build--run)
- [Production Deployment Guidelines](#production-deployment-guidelines)
- [Production Deployment Checklist](#production-deployment-checklist)
- [API Documentation](#api-documentation)
- [Authentication & Authorization](#authentication--authorization)
- [Database Models & Indexes](#database-models--indexes)
- [Document Management](#document-management)
- [Application Lifecycle States](#application-lifecycle-states)
- [Testing & Verification](#testing--verification)
- [Security Features](#security-features)
- [Error Handling](#error-handling)
- [Responsive Design](#responsive-design)
- [Accessibility](#accessibility)
- [Browser Support](#browser-support)
- [Screenshots](#screenshots)
- [Live Demo](#live-demo)
- [Known Limitations](#known-limitations)
- [Future Improvements](#future-improvements)
- [Contributing & Git Workflow](#contributing--git-workflow)
- [License](#license)

---

## Overview

Traditional passport application processing often involves confusing multi-agency procedures, unclear document requirements, appointment scheduling collisions, lack of milestone transparency, and manual administrative record-keeping.

**Passport Sathi** addresses these challenges by providing:
- **A Structured Multi-Step Form:** Divides extensive personal, family, address, and passport details into manageable steps with automatic draft persistence.
- **Enforced Completeness Validation:** Pre-submission guards ensure all required supporting documents (`IDENTITY`, `ADDRESS`, `DOB`, `PHOTO`, and `PREVIOUS_PASSPORT` for re-issues) are uploaded before final submission is allowed.
- **Collision-Free Appointment Booking:** Center and time-slot scheduling backed by database-level compound unique constraints prevents double-booking.
- **Transparent Tracking:** Citizens can search their auto-generated tracking ID (`PAS-YYYY-NNNNNN`) on a public tracking page with a timestamped audit trail.
- **Role-Separated Workspaces:** Tailored interfaces for Applicants, Verification Officers, and Administrators with strict server-side authorization.

---

## Quick Start

Get the application running locally in four steps:

```bash
# 1. Clone the repository
git clone <repository-url>
cd passport-automation-system

# 2. Install all dependencies for backend and frontend
npm run install:all

# 3. Seed demo data (users, applications, appointments)
npm run seed

# 4. Start both backend and frontend concurrently
npm run dev
```

- **Frontend:** [http://localhost:5173](http://localhost:5173)
- **Backend API:** [http://localhost:5000](http://localhost:5000)
- **Health Check:** [http://localhost:5000/api/v1/health](http://localhost:5000/api/v1/health)

*(Note: If local MongoDB is not running on port 27017, the server automatically starts an embedded in-memory database in development mode!)*

---

## Key Features

### 👤 Applicant Features
- **Account Registration & Login:** User signup with email validation and password hashing; session maintained via JWT.
- **Applicant Profile:** View personal details and update phone number and address.
- **Multi-Step Application Form:** Five structured sections (Personal Details, Contact, Family, Employment, Passport Details) with draft auto-saving.
- **Document Upload Checklist:** Category-based uploads (`IDENTITY`, `ADDRESS`, `DOB`, `PHOTO`, `PREVIOUS_PASSPORT`) with file-type (PDF/JPG/PNG) and size (5MB max) validation.
- **Application Submission:** Completeness checks block submission until all mandatory fields and documents are present; generates a unique Application ID (`PAS-YYYY-NNNNNN`).
- **Appointment Scheduling:** Select Passport Seva Kendra, date, and 30-minute time slot with double-booking prevention.
- **Public Application Tracking:** Search application status without logging in at `/track` to view active status and milestone timeline.
- **In-App Notifications:** Real-time alert feed for submission confirmations, appointment bookings, and status changes.

### 👮 Officer Features
- **Operational Dashboard:** Live metrics showing pending verifications, verified documents, approved applications, and daily queue counts.
- **Application Queue:** Searchable and filterable table of submitted applications awaiting inspection.
- **Document Verification:** In-browser document review with per-document `Verify` and `Reject` actions with comments.
- **Status Advancement:** Controlled state machine transitions (`DOCUMENT_VERIFICATION` → `APPROVED` / `REJECTED` → `PRINTING` → `DISPATCHED` → `DELIVERED`).
- **Audit Trail Logging:** Every status change writes an immutable `StatusHistory` record with officer ID, rationale, and timestamp.

### 👑 Administrator Features
- **Analytics Dashboard:** Chart.js visualizations showing application status distribution and scheme types (Regular / Tatkal).
- **User Account Management:** Searchable user directory with role inspection (`applicant`, `officer`, `admin`).
- **Officer Provisioning:** Administrative creation of Officer accounts.
- **Master Application Audit:** Complete system-wide application list with search and filtering.

### ⚙️ Platform Features
- **Role-Based Access Control (RBAC):** Server-side middleware restricting endpoints based on token role.
- **IDOR Protection:** Cross-tenant access guards prevent applicants from accessing other users' records.
- **Zero Client Bundle Secrets:** All sensitive configuration, database URIs, and JWT signing keys remain strictly on the backend.
- **Fluid Layout:** Responsive interface built with Tailwind CSS supporting mobile, tablet, and desktop viewports.

---

## User Roles

| Role | Access Level | Responsibilities |
|---|---|---|
| **Applicant** | Citizen Portal | Fill application form, save drafts, upload documents, book Kendra appointments, submit applications, track progress. |
| **Officer** | Verification Workspace | Inspect application queues, review uploaded documents, verify/reject proofs with comments, update application status. |
| **Administrator** | Administrative Console | Review aggregated analytics, manage user accounts, provision officer credentials, audit all applications. |

---

## System Workflow

```mermaid
flowchart TD
    A[Citizen Registration / Login] --> B[Create Draft Application]
    B --> C[Fill Personal, Contact, Family & Passport Details]
    C --> D[Upload Documents: Identity, Address, DOB, Photo]
    D --> E{Completeness Check}
    E -- Incomplete --> D
    E -- Complete --> F[Select Kendra & Book Appointment Slot]
    F --> G[Submit Application]
    G --> H[System Issues Unique ID: PAS-YYYY-NNNNNN]
    H --> I[Officer Queue: Document Verification]
    I --> J{Officer Inspection}
    J -- Rejected --> K[Status: REJECTED with Comments]
    J -- Verified --> L[Status: APPROVED]
    L --> M[Status: PRINTING]
    M --> N[Status: DISPATCHED]
    N --> O[Status: DELIVERED]
    H -. Query Status .-> P[Public /track Page & In-App Notifications]
    O -. Completion .-> P
```

---

## Technology Stack

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| **Frontend** | React | 18.3.1 | Single page application framework |
| **Bundler** | Vite | 5.3.4 | Development server & production build tool |
| **Styling** | Tailwind CSS | 3.4.6 | Responsive utility-first design system |
| **Icons** | Lucide React | 0.417.0 | UI icons |
| **Charts** | Chart.js & React-ChartJS-2 | 4.4.3 / 5.2.0 | Admin dashboard status & scheme distribution charts |
| **HTTP Client** | Axios | 1.7.2 | API requests with Bearer token interceptor |
| **Routing** | React Router DOM | 6.25.1 | Client-side routing with role-based guards |
| **Backend Runtime** | Node.js | v18+ / v20+ / v22 | Server JavaScript runtime |
| **Backend Framework** | Express | 4.19.2 | RESTful API server |
| **Database** | MongoDB | v6+ / v7+ / Atlas | Document database |
| **ODM** | Mongoose | 8.5.2 | Schema validation and compound indexes |
| **Dev DB Fallback** | MongoMemoryServer | 10.0.0 | In-memory MongoDB for local development |
| **Document Storage** | Supabase Storage (@supabase/supabase-js) | 2.116.0 | Private cloud object storage for application identity proofs & signed URLs |
| **Upload Streaming** | Multer | 1.4.5-lts.1 | In-memory buffer parsing with 5MB limit and MIME filtering |
| **Authentication** | jsonwebtoken | 9.0.2 | Signed JWT bearer tokens (7-day lifespan) |
| **Password Security** | bcryptjs | 2.4.3 | Salted password hashing (10 rounds) |

---

## Project Architecture

```text
passport-automation-system/
├── client/                     # Frontend Application (React + Vite)
│   ├── public/                 # Static assets (logo.png, favicon.ico, _redirects)
│   ├── src/
│   │   ├── components/         # Shared components (Navbar, Footer, StatusBadge, Timeline, etc.)
│   │   ├── context/            # AuthContext.jsx (JWT state & login/logout handlers)
│   │   ├── pages/
│   │   │   ├── admin/          # AdminDashboard, UserManagement, OfficerManagement, AdminApplications
│   │   │   ├── applicant/      # ApplicantDashboard, ApplicationForm, DocumentUpload, AppointmentBooking
│   │   │   ├── officer/        # OfficerDashboard, ApplicationsQueue, ApplicationReview, OfficerAppointments
│   │   │   └── public/         # Home, About, HowItWorks, FAQ, TrackApplication, Login, Register
│   │   ├── services/           # api.js (Axios instance with Bearer interceptor)
│   │   ├── App.jsx             # Route declarations and role wrappers
│   │   ├── index.css           # Tailwind base styles and theme tokens
│   │   └── main.jsx            # React DOM entry point
│   ├── .env.example            # Blueprint for frontend environment variables
│   ├── index.html              # HTML template with metadata and favicon links
│   ├── package.json            # Client dependencies & scripts
│   ├── tailwind.config.js      # Tailwind configuration & theme extensions
│   ├── vercel.json             # Vercel SPA rewrite configuration
│   └── vite.config.js          # Vite config with proxy and host binding
├── server/                     # Backend API (Node.js + Express)
│   ├── config/                 # db.js (MongoDB connection with fail-fast in production)
│   ├── controllers/            # Controller logic (auth, application, document, appointment, etc.)
│   ├── middleware/             # auth.js, upload.js (JWT protect, RBAC, memory upload filter)
│   ├── models/                 # Mongoose schemas (User, Application, Document, Appointment, StatusHistory, Notification)
│   ├── routes/                 # Route files (/api/v1/...)
│   ├── services/               # supabaseStorageService.js, notificationService.js
│   ├── utils/                  # applicationIdGenerator.js (PAS-YYYY-NNNNNN format), autoSeed.js
│   ├── uploads/                # Development/test fallback storage only (.gitkeep)
│   ├── .env.example            # Blueprint for backend environment variables
│   ├── package.json            # Server dependencies & scripts
│   ├── seed.js                 # Database seeder with pre-configured demo accounts
│   ├── server.js               # Express application setup and global error handler
│   ├── test-supabase-storage.js# 20-point Supabase storage & document audit test suite
│   ├── test-e2e-verification.js# 21-point automated full-stack integration test suite
│   └── test-db-synchronization.js # 18-point database persistence & synchronization test suite
├── docs/                       # Project documentation
│   ├── api_list.md             # Complete REST endpoint specification
│   ├── architecture.md         # Layered architectural breakdown
│   ├── er_diagram.md           # Entity-relationship diagrams and field maps
│   └── problem_statement.md    # Academic problem statement and objectives
├── .gitignore                  # Git ignore rules (node_modules, .env, uploads, dist, logs)
├── package.json                # Root scripts runner (install:all, dev, build, start, seed)
├── README.md                   # This documentation
└── start-dev.js                # Concurrently starts backend and frontend
```

---

## System Architecture

```mermaid
flowchart LR
    subgraph Client [Browser / Frontend]
        UI[React 18 + Tailwind CSS]
        Router[React Router DOM]
        Axios[Axios API Client]
        AuthContext[Auth Context / localStorage]
    end

    subgraph Server [Node.js / Express API]
        CORS[CORS Middleware]
        AuthMW[JWT Verification & RBAC Middleware]
        Controllers[Application Controllers]
        Multer[Multer Memory Buffer]
        StorageService[Supabase Storage Service]
    end

    subgraph Storage [Persistence Layer]
        MongoDB[(MongoDB - Application Metadata & Audit)]
        Supabase[(Supabase Storage - Private Cloud Bucket)]
    end

    UI --> Router --> Axios
    AuthContext -. Bearer Token .-> Axios
    Axios -- HTTP Requests --> CORS --> AuthMW --> Controllers
    Controllers --> Multer --> StorageService --> Supabase
    Controllers --> Mongoose[Mongoose ODM] --> MongoDB
```

---

## Prerequisites

- **Node.js:** v18.0.0 or later (tested on v18, v20, and v22)
- **NPM:** v9.0.0 or later
- **MongoDB:** v6.0+ running locally on port `27017` *(Optional for dev: `mongodb-memory-server` boots automatically if local MongoDB is unreachable)*
- **Git:** For source control

---

## Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd passport-automation-system
```
*(Replace `<repository-url>` with your actual repository URL, e.g. `https://github.com/<your-username>/passport-sathi.git`)*

### 2. Install Dependencies
Install dependencies for both `server` and `client` using the root script:
```bash
npm run install:all
```

Or install separately:
```bash
cd server && npm install && cd ..
cd client && npm install && cd ..
```

---

## Environment Variables

### Backend Configuration (`server/.env`)

Copy `server/.env.example` to `server/.env`:
```bash
cp server/.env.example server/.env
```

| Variable | Required | Default / Example | Purpose |
|---|---|---|---|
| `PORT` | Yes | `5000` | Port for the Express server. |
| `NODE_ENV` | Yes | `development` / `production` | In `production`, disables in-memory fallback and requires a real MongoDB connection. |
| `MONGODB_URI` | Yes | `mongodb://127.0.0.1:27017/passport_automation` | MongoDB connection URI (local or MongoDB Atlas). |
| `JWT_SECRET` | Yes | `your_secure_random_jwt_secret_key` | Secret key used to sign and verify JWT tokens. |
| `JWT_EXPIRES_IN` | Yes | `7d` | Lifespan of issued JSON Web Tokens. |
| `CLIENT_URL` | Yes | `http://localhost:5173` | Allowed origin for CORS (must match frontend URL in production). |
| `SUPABASE_URL` | Cloud | `https://your-project.supabase.co` | Supabase project URL for cloud document persistence. |
| `SUPABASE_SERVICE_ROLE_KEY` | Cloud | `your_supabase_service_role_secret` | Privileged secret key for server-side Supabase storage operations. |
| `SUPABASE_BUCKET_NAME` | No | `passport-documents` | Name of the private Supabase storage bucket (default: `passport-documents`). |

> **Security Warning:** Never commit `.env` files, production database credentials, JWT secrets, or Supabase service role keys to source control.

### Frontend Configuration (`client/.env`)

Copy `client/.env.example` to `client/.env`:
```bash
cp client/.env.example client/.env
```

| Variable | Required | Default / Example | Purpose |
|---|---|---|---|
| `VITE_API_URL` | No | *(empty for local dev)* | Base URL for the backend API server. Leave empty during local development to use the Vite proxy. For decoupled production deployments, set to `https://your-api-domain.com`. |

---

## Local Development

### 1. Seed Demo Data
Populate the database with pre-configured demo users, an active draft, and sample appointments:
```bash
npm run seed
```

### 2. Launch Development Servers
```bash
npm run dev
```
Runs `node start-dev.js`, launching the Express backend (port 5000) and the Vite frontend (port 5173).

---

## Demo Credentials

> **Local Development Only:** These credentials are created by `npm run seed` for local testing. **Never use or seed these accounts in a production environment.**

| Role | Email | Password | Access Rights |
|---|---|---|---|
| 👤 **Applicant** | `applicant@passport.dev` | `Password123!` | Submit applications, upload documents, book appointments, track status |
| 👮 **Officer** | `officer@passport.dev` | `Password123!` | Review applications, verify documents, advance status |
| 👑 **Administrator** | `admin@passport.dev` | `Password123!` | Visual analytics, user & officer management, full audit |

---

## Production Build & Run

### 1. Build the Frontend
```bash
npm run build
```
Compiles and minifies React components into `client/dist/` with gzip optimization.

### 2. Run the Production Server
```bash
npm start
```
Executes `node server/server.js` with production environment settings.

---

## Production Deployment Guidelines

The application can be deployed using compatible PaaS, container, or static hosting platforms, subject to the configurations below:

### Frontend Deployment (Static Hosting: Vercel, Netlify, Cloudflare Pages)
- **Build Command:** `npm run build` (or `cd client && npm run build`)
- **Output Directory:** `client/dist`
- **Environment Variable:** Set `VITE_API_URL` to your production backend URL (e.g. `https://api.passportsathi.com`).
- **SPA Rewrites:** `client/vercel.json` and `client/public/_redirects` are included to route all non-file paths to `index.html` (preventing 404s on browser refresh).

### Backend Deployment (Container / PaaS: Render, Railway, Heroku, Docker)
- **Start Command:** `node server/server.js`
- **Environment Variables:** Set `NODE_ENV=production`, `PORT=5000`, `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL`.
- **CORS:** Ensure `CLIENT_URL` matches your deployed frontend domain.

### Document Storage Architecture
- **Production Architecture (Supabase Storage):** Uploaded citizen identity files are sent directly to a private Supabase Storage bucket (`passport-documents`) via server-side memory buffer streams. The Node.js backend generates time-limited signed URLs (`createSignedUrl`) on demand, preventing public URL leaks and ensuring strictly authenticated IDOR/RBAC access control.
- **Local Fallback Adapter:** If Supabase credentials are not configured in local development or test suites, the application gracefully routes uploads through a resilient local storage adapter (`server/uploads/`) with identical API contracts.

---

## Production Deployment Checklist

- [ ] Production MongoDB Atlas cluster configured with TLS/SSL.
- [ ] Strong, cryptographically random `JWT_SECRET` configured (`openssl rand -base64 32`).
- [ ] `NODE_ENV=production` set on the backend.
- [ ] `CLIENT_URL` configured to match the production frontend domain.
- [ ] `VITE_API_URL` configured on the frontend to point to the backend domain.
- [ ] Supabase Project configured with private storage bucket (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_BUCKET_NAME`).
- [ ] Demo seed script (`npm run seed`) **not** executed in production.
- [ ] HTTPS enforced on both frontend and backend domains.
- [ ] Production frontend build passes (`npm run build`).
- [ ] Full-stack automated tests pass (`node server/test-e2e-verification.js`).
- [ ] Database synchronization tests pass (`node server/test-db-synchronization.js`).
- [ ] Supabase storage & document audit tests pass (`node server/test-supabase-storage.js`).
- [ ] No `.env` files or secrets committed to source control.
- [ ] Automated database backup/snapshot policy established on MongoDB Atlas.

---

## API Documentation

All API routes are prefixed with `/api/v1`. Protected routes require `Authorization: Bearer <JWT_TOKEN>`.

### Authentication (`/api/v1/auth`)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Register new applicant account (role is forced to `applicant`). |
| `POST` | `/auth/login` | Public | Authenticate credentials and return signed JWT token. |
| `GET` | `/auth/me` | Protected | Fetch current user profile. |
| `PUT` | `/auth/profile` | Protected | Update profile contact details. |
| `PUT` | `/auth/change-password` | Protected | Change password with current password verification. |

### Applications (`/api/v1/applications`)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `POST` | `/applications/draft` | Applicant | Save or update application draft. |
| `GET` | `/applications/my` | Applicant | Fetch all applications belonging to current user. |
| `GET` | `/applications/:id` | Protected | Fetch application by Mongo ID (ownership/officer verified). |
| `POST` | `/applications/:id/submit` | Applicant | Submit application (validates details and documents). |
| `GET` | `/applications/track/:applicationId` | Public | Track application status and history by formatted ID (`PAS-...`). |

### Documents (`/api/v1/documents`)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `POST` | `/documents/upload` | Applicant | Upload document file (PDF/JPG/PNG max 5MB) directly to Supabase Storage. |
| `GET` | `/documents/application/:applicationId` | Protected | Fetch uploaded document records for an application. |
| `GET` | `/documents/:id/signed-url` | Protected | Generate temporary time-limited signed URL for viewing/downloading. |
| `GET` | `/documents/:id/view` | Protected | Stream or redirect to secure signed document URL with IDOR check. |
| `DELETE` | `/documents/:id` | Applicant | Delete an uploaded document draft and purge from storage bucket. |
| `PATCH` | `/documents/:id/verify` | Officer/Admin | Mark document as `verified` or `rejected` with audit comment. |

### Appointments (`/api/v1/appointments`)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `GET` | `/appointments/centers` | Protected | Fetch Kendra centers and slot availability for a date. |
| `POST` | `/appointments/book` | Applicant | Book appointment slot; protected by compound unique index. |
| `GET` | `/appointments/my` | Applicant | Fetch applicant's scheduled appointments. |
| `GET` | `/appointments/all` | Officer/Admin | Fetch all appointments across centers. |

### Officer Operations (`/api/v1/officer`)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `GET` | `/officer/dashboard-stats` | Officer/Admin | Fetch operational metrics (pending, approved, rejected, queue). |
| `GET` | `/officer/applications` | Officer/Admin | Fetch application queue with status filters and pagination. |
| `PATCH` | `/officer/applications/:id/status` | Officer/Admin | Advance application status and log in `StatusHistory`. |

### Admin Operations (`/api/v1/admin`)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `GET` | `/admin/stats` | Admin | Fetch system-wide aggregation counts and Chart.js chart data. |
| `GET` | `/admin/users` | Admin | List all registered accounts with role filter and search. |
| `POST` | `/admin/officers` | Admin | Create and provision a new Officer account. |
| `GET` | `/admin/applications` | Admin | Master application oversight list with search and filter. |

### Notifications & Health (`/api/v1/notifications`, `/api/v1/health`)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `GET` | `/notifications` | Protected | Retrieve authenticated user's notifications. |
| `PATCH` | `/notifications/:id/read` | Protected | Mark a single notification as read. |
| `PATCH` | `/notifications/read-all` | Protected | Mark all notifications as read. |
| `GET` | `/health` | Public | Health check endpoint returning server status and timestamp. |

---

## Authentication & Authorization

- **Stateless Tokens:** Authentication is handled using JSON Web Tokens (`jsonwebtoken`). The token contains the user's `id` and `role` and is signed with `JWT_SECRET`.
- **Client Storage:** Tokens are stored in browser `localStorage` under the key `pas_token` and attached via Axios request interceptors.
- **Security Note:** Authentication tokens are currently stored in browser `localStorage`. Production deployments should assess XSS protections and consider whether a hardened token-storage strategy (such as HttpOnly Secure cookies) is appropriate.
- **Role-Based Guards (RBAC):** Middleware checks verify user roles at the API level. Unauthenticated requests receive `401 Unauthorized`; unauthorized roles receive `403 Forbidden`.
- **IDOR Protection:** Resource ownership is checked on application and document endpoints to prevent unauthorized cross-tenant data access.

---

## Database Models & Indexes

```mermaid
erDiagram
    User ||--o{ Application : "owns"
    User ||--o{ Appointment : "books"
    User ||--o{ Notification : "receives"
    Application ||--o{ Document : "contains"
    Application ||--o{ Appointment : "schedules"
    Application ||--o{ StatusHistory : "records"

    User {
        ObjectId _id PK
        string name
        string email UK
        string phone
        string password
        string role
        date createdAt
    }

    Application {
        ObjectId _id PK
        string applicationId UK
        ObjectId userId FK
        string applicationType
        object personalDetails
        object contactDetails
        object familyDetails
        object employmentDetails
        object passportDetails
        string status
        date submittedAt
        date createdAt
        date updatedAt
    }

    Document {
        ObjectId _id PK
        ObjectId applicationId FK
        string documentType
        string fileName
        string fileUrl
        string status
        string verificationComment
        date uploadedAt
    }

    Appointment {
        ObjectId _id PK
        ObjectId applicationId FK
        ObjectId applicantId FK
        string center
        string date
        string time
        string status
        date createdAt
    }

    StatusHistory {
        ObjectId _id PK
        ObjectId applicationId FK
        string status
        string comment
        ObjectId updatedBy FK
        date timestamp
    }

    Notification {
        ObjectId _id PK
        ObjectId userId FK
        string title
        string message
        string type
        boolean isRead
        date createdAt
    }
```

### Verified Indexes:
1. `User.email`: Unique index (`unique: true`) preventing duplicate email registrations.
2. `Application.applicationId`: Unique sparse index (`unique: true, sparse: true`) for official tracking IDs.
3. `Appointment`: Compound unique index on `{ center: 1, date: 1, time: 1 }` preventing double-booking race conditions at the database level.

---

## Document Management

- **Supported Document Types:**
  - `IDENTITY`: Proof of Identity (Aadhaar, Voter ID, PAN)
  - `ADDRESS`: Proof of Address (Utility bill, Bank passbook, Rent agreement)
  - `DOB`: Proof of Date of Birth (Birth certificate, School leaving certificate)
  - `PHOTO`: Passport-sized photograph
  - `PREVIOUS_PASSPORT`: Required when application type is `REISSUE`
- **Cloud Storage Architecture:** Files are held in memory buffer (`multer.memoryStorage()`) and uploaded directly to a private Supabase Storage bucket (`passport-documents`) under a structured path convention: `documents/{userId}/{applicationId}/{uuid}-{sanitizedFilename}`.
- **File Validation:** Validated for MIME types (`application/pdf`, `image/jpeg`, `image/png`) and file size (max 5MB).
- **Completeness Enforcement:** Applications cannot transition from `DRAFT` to `SUBMITTED` until all mandatory document categories are uploaded.
- **Access Control & Signed URLs:** Documents are secured via time-limited signed URLs (`GET /api/v1/documents/:id/signed-url` and `/view`) with strict IDOR ownership and officer RBAC verification.
- **Lifecycle Immutability:** Once an application is submitted, uploaded documents cannot be deleted by the applicant.

---

## Application Lifecycle States

The application state machine implements the following statuses:

```text
[ DRAFT ]
   │
   ▼
[ SUBMITTED ] (Auto-issues PAS-YYYY-NNNNNN)
   │
   ▼
[ DOCUMENT_VERIFICATION ] (Officer reviews uploaded proofs)
   │
   ├──► [ REJECTED ] (If documents are invalid)
   │
   ▼
[ APPOINTMENT_SCHEDULED ] (Kendra visit slot confirmed)
   │
   ▼
[ APPOINTMENT_COMPLETED ] (In-person verification cleared)
   │
   ▼
[ BACKGROUND_VERIFICATION ] (Simulated security check)
   │
   ▼
[ APPROVED ] (Final officer approval)
   │
   ▼
[ PRINTING ] (Passport booklet queued for printing)
   │
   ▼
[ DISPATCHED ] (Handed to courier)
   │
   ▼
[ DELIVERED ] (Delivered to registered address)
```

---

## Testing & Verification

Automated test suites verify the full application stack against the running backend and MongoDB instance:

### 1. Supabase Storage & Document Audit Test Suite
Tests memory buffer uploads, private storage path structures, document replacement/upsert, metadata persistence in MongoDB, signed URL generation, IDOR cross-tenant isolation, and submission immutability rules:
```bash
node server/test-supabase-storage.js
```
*Result: 20 / 20 checks passing (100% success rate).*

### 2. Full-Stack E2E & Security Verification
Tests registration, draft persistence, completeness validation, document uploads, appointment collision protection, officer verification, public tracking, admin metrics, and RBAC guards:
```bash
node server/test-e2e-verification.js
```
*Result: 21 / 21 checks passing (100% success rate).*

### 3. Database Persistence & Synchronization
Tests direct database writes, reads, updates, API round-trips, two-way data reflection, multi-user simultaneous access, session persistence, and test record cleanup:
```bash
node server/test-db-synchronization.js
```
*Result: 18 / 18 checks passing (100% success rate).*

### 4. Production Build Validation
Compiles all JSX and CSS modules into optimized static assets:
```bash
npm --prefix client run build
```
*Result: Production build completed successfully with 0 errors (1641 modules).*

---

## Security Features

- **Salted Password Hashing:** User passwords hashed using `bcryptjs` (10 rounds) in Mongoose pre-save hooks; plain-text passwords never stored or returned in responses (`select: false`).
- **Stateless Authorization:** Tokens verified per request; roles checked server-side via Express middleware.
- **IDOR Protection:** Resource ownership checks prevent unauthorized cross-tenant data access.
- **Race Condition Prevention:** Database-level compound unique index prevents appointment slot double-booking.
- **Environment Isolation:** All secrets, database URIs, and JWT keys remain strictly on the backend.
- **CORS Restriction:** Express server restricts incoming requests to the configured `CLIENT_URL`.

---

## Error Handling

- **Uniform Error Responses:** Server catch blocks return structured JSON:
  ```json
  {
    "success": false,
    "message": "Human-readable description of error"
  }
  ```
- **Standard HTTP Codes:** Uses appropriate status codes (`200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`, `500 Server Error`).
- **Client Error Feedback:** The frontend displays user-friendly alert banners and toast notifications without exposing raw stack traces.

---

## Responsive Design

Passport Sathi implements a responsive interface using Tailwind CSS breakpoints:
- **Desktop:** 1920px, 1440px, 1366px
- **Tablet:** 1024px, 768px
- **Mobile:** 430px, 390px, 375px

Navigation collapses into an accessible mobile drawer on smaller screens, and data tables support horizontal scrolling containers.

---

## Accessibility

- **Semantic HTML5:** Landmark elements (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`) used throughout.
- **Form Association:** Inputs include associated `<label>` elements and visible focus rings.
- **Visual Contrast:** High-contrast text and badge colors for readability.
- **Keyboard Navigation:** Links, buttons, and form controls are accessible via keyboard tab navigation.
*(Note: Formal WCAG certification has not been conducted.)*

---

## Browser Support

Tested on modern evergreen browser versions:
- Google Chrome
- Mozilla Firefox
- Microsoft Edge
- Apple Safari

*(Note: Browser compatibility has not been formally validated across legacy or non-evergreen browser versions.)*

---

## Screenshots

Screenshots can be added here as visual captures are produced during deployment. Example sections include:
- Landing Page & Features
- Applicant Dashboard & Multi-Step Application Form
- Document Upload Checklist
- Kendra Center & Slot Booking
- Officer Verification Workspace & Document Inspection
- Public Tracking Timeline
- Admin Analytics Console & User Management

---

## Live Demo

> **Live demo: To be added after deployment.**

---

## Known Limitations

1. **Development Storage Fallback:** When Supabase credentials (`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`) are intentionally omitted during local offline development or automated test runs, the application routes uploads through the local fallback adapter at `server/uploads/`. Production deployments must configure Supabase Storage.
2. **Simulated Email Delivery:** Email notifications are currently logged to the console using a Nodemailer stub during development. Production email delivery requires configuring live SMTP credentials.
3. **Simulated Verification Workflows:** Background checks, police verification, and passport issuance are simulated within the application's state machine and do not connect to live government databases.

---

## Future Improvements

The following features are planned for future development:
- [ ] Transactional email delivery via SMTP (SendGrid / AWS SES).
- [ ] SMS notifications and OTP verification via Twilio or Fast2SMS.
- [ ] Payment gateway integration (Razorpay / Stripe) for application fee collection.
- [ ] Automated PDF generation for completed application summaries and appointment receipts.
- [ ] Exportable compliance reports and audit log archiving.

---

## Contributing & Git Workflow

Contributions are welcome! Follow this workflow:

1. **Fork the Repository**
2. **Create a Feature Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Make Your Changes and Run Tests**
   ```bash
   node server/test-e2e-verification.js
   node server/test-db-synchronization.js
   npm --prefix client run build
   ```
4. **Commit Your Changes**
   ```bash
   git commit -m "feat: describe your change"
   ```
5. **Push to Your Fork**
   ```bash
   git push origin feature/your-feature-name
   ```
6. **Open a Pull Request** describing your changes and verification results.

---

## License

This project is licensed under the [ISC License](package.json).
