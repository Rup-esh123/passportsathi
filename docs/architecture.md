# Architecture & System Design Documentation

## 1. System Architecture

```
+-----------------------------------------------------------------------+
|                             CLIENT (React.js)                         |
|  - React Router DOM (Role-Based Protected Routes)                     |
|  - Axios API Client (with Bearer Token Interceptor)                   |
|  - Tailwind CSS + Lucide Icons (Responsive Glassmorphism UI)         |
|  - Chart.js (Admin/Officer Visual Analytics)                          |
+-----------------------------------+-+---------------------------------+
                                    |
                            HTTP / REST (JSON)
                                    |
+-----------------------------------v-----------------------------------+
|                           SERVER (Express.js)                         |
|  - Express Application Server & REST Routes                           |
|  - Authentication & Role Middleware (JWT + Bcrypt)                   |
|  - File Upload Handler (Multer -> local /uploads)                     |
|  - Application State Machine Service                                  |
|  - Stubbed Nodemailer Service (Console Logging Notification Events)   |
+-----------------------------------+-+---------------------------------+
                                    |
                            Mongoose ODM
                                    |
+-----------------------------------v-----------------------------------+
|                           DATABASE (MongoDB)                          |
|  - Collections: users, applications, documents, appointments,        |
|                 notifications, statusHistory                          |
|  - Compound Unique Index: appointments { center:1, date:1, time:1 }    |
+-----------------------------------------------------------------------+
```

---

## 2. Directory Structure

```
passport-automation/
├── client/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/       # Reusable UI (Navbar, Sidebar, StatusBadge, NotificationBell, Card)
│   │   ├── context/          # AuthContext & NotificationContext
│   │   ├── hooks/            # Custom hooks (useAuth, useApplication)
│   │   ├── layouts/          # AuthLayout, DashboardLayout, PublicLayout
│   │   ├── pages/            # Public, Applicant, Officer, and Admin views
│   │   ├── services/         # Axios instance & API wrapper functions
│   │   ├── App.jsx           # Master route configuration
│   │   └── main.jsx
│   ├── index.html
│   ├── tailwind.config.js
│   └── package.json
├── server/
│   ├── config/               # Database connection (mongoose) & environment constants
│   ├── controllers/          # Request handlers for auth, apps, docs, appointments, admin
│   ├── middleware/           # authMiddleware, roleGuard, errorHandler, uploadMiddleware
│   ├── models/               # User, Application, Document, Appointment, Notification, StatusHistory
│   ├── routes/               # Modular Express router files
│   ├── services/             # Application state machine, Application ID generator, Email stub
│   ├── utils/                # Constants, helpers
│   ├── uploads/              # Local storage for uploaded document files
│   ├── seed.js               # Demo data seeder script
│   ├── server.js             # Express entry point
│   └── package.json
├── docs/                     # Planning & Architecture documentation
├── README.md
└── .gitignore
```

---

## 3. Security Implementation Strategy

1. **Password Hashing**: Bcrypt with salt rounds = 10 for all stored passwords.
2. **Authentication**: JWT signed with secret key, stored safely in localStorage/cookies, attached as `Bearer` header on Axios requests.
3. **Role-Based Access Control (RBAC)**:
   - Server-side middleware `verifyRole(['applicant', 'officer', 'admin'])` guards all endpoints.
   - Client-side `<ProtectedRoute allowedRoles={['...']} />` guards route renders.
4. **Data Isolation & Ownership Verification**:
   - Applicants can only read/edit their own applications (`application.userId == req.user.id`).
5. **File Upload Security**:
   - Multer mime-type filter restricting uploads to `image/jpeg`, `image/png`, `application/pdf`.
   - File size cap (5MB per file).
   - Filenames sanitized with unique timestamps and random hashes to prevent overwrites.
6. **Input Validation**: Express-validator or Jongoose schema-level validations for email formats, phone numbers, and required fields.

---

## 4. MVP Phase Roadmap (Phases 1 - 8)

- **Phase 1 — Planning docs**: Problem statement, ER diagram, API list, Architecture notes.
- **Phase 2 — Project scaffolding**: Express backend + Vite React frontend + Tailwind setup + Mongoose connection + Routing shell.
- **Phase 3 — Auth & RBAC**: JWT login/register, Auth Context, Role guards, Dashboard redirects.
- **Phase 4 — Applicant core flow**: Multi-step form with draft save, document upload, completeness guard, auto ID generator (`PAS-YYYY-NNNNNN`), Applicant dashboard.
- **Phase 5 — Appointment booking**: Center/slot selection with database-level compound unique index preventing double booking.
- **Phase 6 — Officer workflow**: Officer queue, application details review, document approval/rejection with comments, workflow state machine updates.
- **Phase 7 — Tracking & notifications**: Public tracking timeline page, in-app notification bell & system.
- **Phase 8 — Admin dashboard & verification**: Admin stats (Chart.js), user/officer management, global application control, complete checklist verification.
