# Problem Statement & System Requirements

## Problem Statement
Traditional paper-based passport application systems suffer from operational inefficiencies, high administrative overhead, manual verification delays, double-booking conflicts, and a lack of real-time application tracking for citizens. 

The **Passport Automation System (PAS)** is a comprehensive, full-stack digital solution designed to streamline the passport issuance lifecycle. The system provides an end-to-end automated workflow—from initial application submission and document upload to officer review, appointment scheduling, and automated status tracking.

> **Note**: This application is an academic prototype. All government verifications, police checks, and notifications are simulated within the application environment.

---

## Core Features List

### 1. Applicant Portal
- **Authentication & Security**: Account registration, secure login with JWT, role-based access control, password hashing with bcrypt.
- **Multi-Step Application Form**: Modular, step-by-step form (Personal, Contact, Family, Employment, Passport Details, Declaration) with draft auto-saving capability.
- **Document Management**: File upload for required documents (Identity Proof, Address Proof, Date of Birth Proof, Passport Photo, Previous Passport if re-issue).
- **Automated Completeness Check**: Blocks submission until all mandatory documents are uploaded.
- **Unique Application ID Generation**: Formatted as `PAS-YYYY-NNNNNN` upon submission.
- **Smart Appointment Booking**: Center selection, date & time slot picker with database-level conflict prevention (prevents double-booking).
- **Real-Time Application Tracking**: Public and applicant-facing progress tracker displaying status changes, timestamps, and history log.
- **In-App Notifications**: Alerts on status updates, document requests, and appointment reminders.

### 2. Officer Dashboard
- **Queue & Stats Overview**: Total pending, reviewed, approved, rejected applications, and today's appointments.
- **Application Review Interface**: Detailed view of applicant details, uploaded documents, and appointment records.
- **Granular Verification**: Approve/reject individual documents or request additional documents with comments.
- **Workflow State Management**: Advance application through defined verification stages (`DOCUMENT_VERIFICATION`, `BACKGROUND_VERIFICATION`, `APPROVED`, `REJECTED`, etc.).
- **Audit Logging**: Automatic timestamped entry in `statusHistory` for every state change.

### 3. Admin Console
- **User & Officer Management**: Register, view, update, deactivate officer and applicant accounts.
- **Application Oversight**: Master view of all submitted applications with multi-criteria filtering and search.
- **Center & Slot Configuration**: Manage fictional passport centers, active dates, operating hours, and slot capacities.
- **Analytics & Metrics**: Visual charts (Chart.js) showing application submission trends, status breakdowns, and processing performance.
