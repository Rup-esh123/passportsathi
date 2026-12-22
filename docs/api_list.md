# Passport Automation System — REST API Endpoint Specification

All endpoints are prefixed with `/api/v1`. Protected routes require a valid HTTP header: `Authorization: Bearer <JWT_TOKEN>`.

---

## 1. Authentication & User Management (`/api/v1/auth`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register new applicant account |
| POST | `/auth/login` | Public | Authenticate user, return JWT token & user profile |
| GET | `/auth/me` | Protected | Fetch current logged-in user details |
| PUT | `/auth/profile` | Protected | Update profile details (phone, address) |

---

## 2. Applications (`/api/v1/applications`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/applications/draft` | Applicant | Create or update a draft application |
| GET | `/applications/my` | Applicant | Fetch logged-in user's applications |
| GET | `/applications/:id` | Protected (Owner/Officer/Admin) | Get application details by ID or `applicationId` |
| POST | `/applications/:id/submit` | Applicant | Submit application (verifies document completeness) |
| GET | `/applications/track/:applicationId` | Public | Publicly track application status timeline |

---

## 3. Documents (`/api/v1/documents`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/documents/upload` | Applicant | Upload document (Multer form-data) |
| GET | `/documents/application/:applicationId` | Protected | Fetch documents for an application |
| DELETE | `/documents/:id` | Applicant | Delete uploaded document draft |
| PATCH | `/documents/:id/verify` | Officer/Admin | Verify/Reject a document with comment |

---

## 4. Appointments (`/api/v1/appointments`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/appointments/centers` | Protected | List available passport centers & available slots |
| POST | `/appointments/book` | Applicant | Book appointment slot (prevents duplicate center/date/time) |
| GET | `/appointments/my` | Applicant | Fetch user's booked appointments |
| GET | `/appointments/center/:centerName` | Officer/Admin | Get appointment queue for a specific center |
| PATCH | `/appointments/:id/status` | Officer/Admin | Update appointment status (`COMPLETED`/`CANCELLED`) |

---

## 5. Officer Operations (`/api/v1/officer`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/officer/dashboard-stats` | Officer/Admin | Get summary statistics (pending, today's appointments, etc.) |
| GET | `/officer/applications` | Officer/Admin | Fetch application queue (with status filters & pagination) |
| PATCH | `/officer/applications/:id/status` | Officer/Admin | Update application status in workflow state machine |

---

## 6. Admin Management (`/api/v1/admin`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/admin/stats` | Admin | Aggregate system-wide statistics & Chart.js data |
| GET | `/admin/users` | Admin | List all registered users with role filter |
| POST | `/admin/officers` | Admin | Create new Officer account |
| PATCH | `/admin/users/:id/role` | Admin | Update user role or toggle account active status |
| GET | `/admin/applications` | Admin | Master application list with full search & filters |

---

## 7. Notifications (`/api/v1/notifications`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/notifications` | Protected | Fetch user's in-app notifications |
| PATCH | `/notifications/:id/read` | Protected | Mark notification as read |
| PATCH | `/notifications/read-all` | Protected | Mark all notifications as read |
