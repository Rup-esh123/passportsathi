# Entity-Relationship Diagram & Database Schemas

## Application Status State Machine
The system strictly enforces the following linear state machine for `applications.status`:

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> SUBMITTED : Applicant Submits (Docs Complete)
    SUBMITTED --> DOCUMENT_VERIFICATION : Officer Picks Up
    DOCUMENT_VERIFICATION --> APPOINTMENT_SCHEDULED : Docs Verified & Appointment Booked
    APPOINTMENT_SCHEDULED --> APPOINTMENT_COMPLETED : Applicant Attends Center
    APPOINTMENT_COMPLETED --> BACKGROUND_VERIFICATION : In-person Verification Done
    BACKGROUND_VERIFICATION --> APPROVED : Police & Clearance Approved
    BACKGROUND_VERIFICATION --> REJECTED : Clearance Failed / Rejected
    APPROVED --> PRINTING : Passport Printing Initiated
    PRINTING --> DISPATCHED : Dispatched via Postal Service
    DISPATCHED --> DELIVERED : Delivered to Applicant
    DELIVERED --> [*]
```

---

## Entity-Relationship Diagram (Mermaid)

```mermaid
erDiagram
    USERS ||--o{ APPLICATIONS : "submits"
    USERS ||--o{ NOTIFICATIONS : "receives"
    USERS ||--o{ STATUS_HISTORY : "triggers/updates"
    APPLICATIONS ||--o{ DOCUMENTS : "contains"
    APPLICATIONS ||--o1 APPOINTMENTS : "has"
    APPLICATIONS ||--o{ STATUS_HISTORY : "tracks"

    USERS {
        ObjectId _id PK
        string name
        string email UK
        string phone
        string password
        string role "applicant | officer | admin"
        date createdAt
    }

    APPLICATIONS {
        ObjectId _id PK
        string applicationId UK "PAS-YYYY-NNNNNN"
        ObjectId userId FK
        string applicationType "NEW | REISSUE | TATPAL"
        object personalDetails
        object contactDetails
        object familyDetails
        object employmentDetails
        object passportDetails
        string status "Enum state"
        date submittedAt
        date updatedAt
    }

    DOCUMENTS {
        ObjectId _id PK
        ObjectId applicationId FK
        string documentType "IDENTITY | ADDRESS | DOB | PHOTO | PREVIOUS_PASSPORT | OTHER"
        string fileUrl
        string status "pending | verified | rejected"
        string verificationComment
        date uploadedAt
    }

    APPOINTMENTS {
        ObjectId _id PK
        ObjectId applicationId FK
        ObjectId applicantId FK
        string center "Passport Seva Kendra ID/Name"
        date date
        string time "09:00 - 09:30"
        string status "SCHEDULED | COMPLETED | CANCELLED"
        date createdAt
    }

    NOTIFICATIONS {
        ObjectId _id PK
        ObjectId userId FK
        string title
        string message
        string type "INFO | SUCCESS | WARNING | ERROR"
        boolean isRead
        date createdAt
    }

    STATUS_HISTORY {
        ObjectId _id PK
        ObjectId applicationId FK
        string status
        string comment
        ObjectId updatedBy FK
        date timestamp
    }
```

---

## Data Schema Field Breakdown

### 1. `users`
- `_id`: `ObjectId` (Primary Key)
- `name`: `String` (Required)
- `email`: `String` (Required, Unique, Lowercase)
- `phone`: `String` (Required)
- `password`: `String` (Hashed with bcrypt salt round 10)
- `role`: `String` (Enum: `applicant`, `officer`, `admin`)
- `createdAt`: `Date`

### 2. `applications`
- `_id`: `ObjectId`
- `applicationId`: `String` (Unique, format `PAS-YYYY-NNNNNN`)
- `userId`: `ObjectId` (Ref: `users`)
- `applicationType`: `String` (Enum: `NEW`, `REISSUE`, `TATPAL`)
- `personalDetails`: `Object` (`givenName`, `surname`, `dob`, `gender`, `placeOfBirth`, `maritalStatus`, `aadharNumber`)
- `contactDetails`: `Object` (`email`, `phone`, `street`, `city`, `state`, `pincode`)
- `familyDetails`: `Object` (`fatherName`, `motherName`, `spouseName`)
- `employmentDetails`: `Object` (`employmentType`, `organization`, `isGovernmentServant`)
- `passportDetails`: `Object` (`bookletType`, `validityType`, `previousPassportNo`, `issueDate`)
- `status`: `String` (Enum: State machine values)
- `submittedAt`: `Date`
- `updatedAt`: `Date`

### 3. `documents`
- `_id`: `ObjectId`
- `applicationId`: `ObjectId` (Ref: `applications`)
- `documentType`: `String` (Enum: `IDENTITY`, `ADDRESS`, `DOB`, `PHOTO`, `PREVIOUS_PASSPORT`, `OTHER`)
- `fileUrl`: `String`
- `status`: `String` (Enum: `pending`, `verified`, `rejected`, default: `pending`)
- `verificationComment`: `String`
- `uploadedAt`: `Date`

### 4. `appointments`
- `_id`: `ObjectId`
- `applicationId`: `ObjectId` (Ref: `applications`)
- `applicantId`: `ObjectId` (Ref: `users`)
- `center`: `String` (Name/Code of center)
- `date`: `String` (YYYY-MM-DD)
- `time`: `String` (HH:MM slot, e.g. "10:00 AM")
- `status`: `String` (Enum: `SCHEDULED`, `COMPLETED`, `CANCELLED`)
- **Index**: Unique compound index on `{ center: 1, date: 1, time: 1 }` to prevent double booking.

### 5. `notifications`
- `_id`: `ObjectId`
- `userId`: `ObjectId` (Ref: `users`)
- `title`: `String`
- `message`: `String`
- `type`: `String` (Enum: `INFO`, `SUCCESS`, `WARNING`, `ERROR`)
- `isRead`: `Boolean` (Default: `false`)
- `createdAt`: `Date`

### 6. `statusHistory`
- `_id`: `ObjectId`
- `applicationId`: `ObjectId` (Ref: `applications`)
- `status`: `String`
- `comment`: `String`
- `updatedBy`: `ObjectId` (Ref: `users`)
- `timestamp`: `Date`
