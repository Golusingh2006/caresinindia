# Care in India — Healthcare Discovery & Clinical Appointment Platform

[![Node.js Version](https://img.shields.io/badge/Node.js-18%2B-brightgreen.svg)](https://nodejs.org/)
[![React Version](https://img.shields.io/badge/React-18-blue.svg)](https://react.dev/)
[![MongoDB Atlas](https://img.shields.io/badge/Database-MongoDB%20Atlas-green.svg)](https://www.mongodb.com/)
[![Tailwind CSS](https://img.shields.io/badge/CSS-Tailwind%203-38bdf8.svg)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Bundler-Vite%208-646cff.svg)](https://vitejs.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**Care in India** is a modern, enterprise-grade digital health ecosystem connecting patients across India with top medical specialists, super-speciality hospitals, and clinical departments. The platform features strict role-based authorization (RBAC), automatic synchronization between registered healthcare providers and patient discovery listings, and a real-time appointment time slot locking system that connects doctors and patients dynamically.

---

## Table of Contents

- [1. Architecture & Tech Stack](#1-architecture--tech-stack)
- [2. System Architecture Diagram](#2-system-architecture-diagram)
- [3. Feature Breakdown & Logic Documentation](#3-feature-breakdown--logic-documentation)
  - [Feature 1: 100% Dynamic MongoDB Data Model](#feature-1-100-dynamic-mongodb-data-model)
  - [Feature 2: Strict Role-Based Authentication & Login Lock (RBAC)](#feature-2-strict-role-based-authentication--login-lock-rbac)
  - [Feature 3: Workspace Isolation & Route Guarding](#feature-3-workspace-isolation--route-guarding)
  - [Feature 4: Provider Registration & Patient Discovery Sync](#feature-4-provider-registration--patient-discovery-sync)
  - [Feature 5: Real-Time Appointment Time Slot Locking](#feature-5-real-time-appointment-time-slot-locking)
  - [Feature 6: Synchronized Doctor–Patient Live Connection](#feature-6-synchronized-doctorpatient-live-connection)
  - [Feature 7: Doctor Directory, Search & Multi-Criteria Filtering](#feature-7-doctor-directory-search--multi-criteria-filtering)
  - [Feature 8: Hospital Network & Medical Facilities](#feature-8-hospital-network--medical-facilities)
  - [Feature 9: Specialities & 4-Column Mega Menu](#feature-9-specialities--4-column-mega-menu)
  - [Feature 10: Patient Medical Records & Consultation Slips](#feature-10-patient-medical-records--consultation-slips)
- [4. Database Schemas](#4-database-schemas)
- [5. API Reference & Endpoints](#5-api-reference--endpoints)
- [6. Security & Privacy Safeguards](#6-security--privacy-safeguards)
- [7. Installation & Setup Guide](#7-installation--setup-guide)
- [8. Git Repositories](#8-git-repositories)

---

## 1. Architecture & Tech Stack

```
careinindia/
├── caresinindia/          # Client-side SPA (React 18 + Vite + Tailwind CSS)
└── caresinindiaBackend/   # REST API Server (Node.js + Express + Mongoose)
```

| Layer | Technologies & Tools |
| :--- | :--- |
| **Frontend** | React 18, Vite, React Router DOM v6, Tailwind CSS, Lucide React, Axios, KaTeX |
| **Backend** | Node.js (v18+), Express.js, Mongoose ODM, JWT (jsonwebtoken), bcryptjs, cookie-parser, CORS |
| **Database** | MongoDB Atlas (Cloud Cluster `cIn` DB) |
| **Authentication**| Hybrid JWT Auth (HTTP-Only Secure Cookie + LocalStorage Bearer Token) |
| **Styling** | Responsive Mobile-First Glassmorphism & Custom Centralized Loaders |

---

## 2. System Architecture Diagram

```mermaid
flowchart TD
    subgraph Client ["Frontend: React 18 + Vite SPA (:5173)"]
        UI_Home["Public Home Page (/)"]
        UI_Patient["Patient Portal (/doctors, /hospitals, /profile)"]
        UI_Doctor["Doctor Workspace (/doctor/dashboard, /provider/profile)"]
        Guard["ProtectedRoute (RBAC Router Guard)"]
        AxiosClient["Axios API Client + Interceptors"]
    end

    subgraph API ["Backend: Express.js REST API (:8080)"]
        AuthMiddleware["JWT Authentication Middleware"]
        RBAC["Role Authorization Guard"]
        CtrlAuth["Auth Controller (login, register, getMe)"]
        CtrlProvider["Provider Controller (syncs Doctor & Hospital)"]
        CtrlAppointment["Appointment Controller (slot locking & sync)"]
        CtrlDoctor["Doctor Controller (filtering & search)"]
        CtrlHospital["Hospital Controller (zones & groups)"]
    end

    subgraph Database ["MongoDB Atlas Database (cIn)"]
        ColUsers[("openSchemas / Users")]
        ColDoctors[("Doctors")]
        ColHospitals[("Hospitals")]
        ColSpecs[("Specialities")]
        ColProviderProfile[("DoctorHospitals")]
        ColAppointments[("Appointments")]
    end

    %% Client routing
    UI_Home --> Guard
    UI_Patient --> Guard
    UI_Doctor --> Guard
    Guard --> AxiosClient

    %% API requests
    AxiosClient -->|Bearer Token & Cookies| AuthMiddleware
    AuthMiddleware --> RBAC
    RBAC --> CtrlAuth
    RBAC --> CtrlProvider
    RBAC --> CtrlAppointment
    RBAC --> CtrlDoctor
    RBAC --> CtrlHospital

    %% DB Queries
    CtrlAuth <--> ColUsers
    CtrlProvider <--> ColProviderProfile
    CtrlProvider -->|Auto-Sync| ColDoctors
    CtrlProvider -->|Auto-Sync| ColHospitals
    CtrlProvider -->|Auto-Sync| ColSpecs
    CtrlAppointment <--> ColAppointments
    CtrlDoctor <--> ColDoctors
    CtrlHospital <--> ColHospitals
```

---

## 3. Feature Breakdown & Logic Documentation

---

### Feature 1: 100% Dynamic MongoDB Data Model

#### Overview
All hardcoded mock files in the codebase were completely replaced with live cloud queries against MongoDB Atlas.

#### Underlying Logic & Implementation
- **Zero Frontend Data**: The legacy `src/data` folder has been deleted. Every doctor, hospital, specialty, blog, review, and appointment is fetched live through REST endpoints.
- **Dynamic Options**: Filter dropdowns (e.g., specialities, hospital networks, cities) are calculated dynamically using `useMemo` from active database documents rather than hardcoded lists.
- **Centralized Branded Loader**: When loading state is active, the centralized `<Loader />` component displays an animated pulsing logo and status indicator.

---

### Feature 2: Strict Role-Based Authentication & Login Lock (RBAC)

#### Overview
Ensures that patients, doctors, and hospitals have segregated access. Users cannot log into a patient portal with doctor credentials or vice-versa.

#### Underlying Logic & Implementation
1. **Database Role Enforcement**: Every user in `openSchema` has a strict `role` (`"patient"`, `"doctor"`, `"doctor/hospital"`, or `"admin"`).
2. **Login Role Verification (`controllers/cINcontroller.js`)**:
   - The login endpoint receives `{ email, password, role }`.
   - After password validation using `bcrypt.compare`, the server compares the user's selected role with their actual registered role in MongoDB:
     - **Selected "patient" with Doctor credentials**:
       Returns **403 Forbidden**:
       > *"Access Denied: You selected 'Patient', but these credentials belong to a registered Doctor / Hospital account. Please select 'Doctor / Hospital' role to log in."*
     - **Selected "doctor/hospital" with Patient credentials**:
       Returns **403 Forbidden**:
       > *"Access Denied: You selected 'Doctor / Hospital', but these credentials belong to a registered Patient account. Please select 'Patient' role to log in."*
3. **Frontend Reactive Handling (`Login.jsx`)**:
   - The UI displays dismissible error alert banners immediately on 403 Forbidden, preventing session tokens from being accepted on role mismatch.

---

### Feature 3: Workspace Isolation & Route Guarding

#### Overview
Doctors and hospitals are scoped exclusively to their clinical workspace. When logged in, they cannot browse patient discovery routes or patient blogs.

#### Underlying Logic & Implementation
1. **Router Protection (`AppRoutes.jsx`)**:
   - Patient discovery routes are restricted to `allowedRoles={['patient', 'user', 'admin']}`:
     - `/doctors`, `/doctor`, `/doctors/:id`, `/doctor/:id`
     - `/hospitals`, `/hospital`, `/hospitals/:id`, `/hospital/:id`
     - `/specialities`, `/specialist`, `/specialists`, `/specialities/:id`, `/specialist/:id`
     - `/blog`, `/patient-review`, `/patient-review/:id`
     - `/profile`, `/bookings`, `/my-appointments`, `/reports`, `/my-reports`, `/book-appointment`
   - Provider routes are restricted to `allowedRoles={['doctor', 'doctor/hospital', 'admin']}`:
     - `/doctor/dashboard`, `/provider/register`, `/provider/profile`
2. **Automatic Doctor Redirection (`ProtectedRoute.jsx`)**:
   - If an authenticated doctor or hospital attempts to visit any patient discovery URL, `ProtectedRoute` redirects them immediately with `<Navigate to="/doctor/dashboard" replace />`.
3. **Home Page Redirection (`HomePage.jsx`)**:
   - If an authenticated doctor accesses the root page (`/`), they are redirected directly to `/doctor/dashboard`.
4. **Header Navigation Isolation (`Header.jsx`)**:
   - **Doctor View**:
     - Main Nav: `Dashboard` (`/doctor/dashboard`), `My Patients & Schedule` (`/doctor/dashboard`), `Provider Profile` (`/provider/profile`).
     - Right Actions: Doctor Name with role badge, `Provider Setup`, `Doctor Dashboard` CTA button, `Logout`.
     - Completely hides `Find a Doctor`, `Hospitals`, `Specialities`, `Patient Blogs`, `My Bookings`, and `Book Appointment`.
   - **Patient View**:
     - Displays full patient discovery navigation, profile link, `My Bookings`, `Reports`, and `Book Appointment`.

---

### Feature 4: Provider Registration & Patient Discovery Sync

#### Overview
Whenever a new doctor or hospital registers or updates their practice profile, their data is instantly published into the patient discovery collections so patients can book appointments with them immediately.

#### Underlying Logic & Implementation
When a provider submits their profile via `POST /api/provider` ([`providerController.js`](file:///c:/Users/singh/OneDrive/Desktop/caresinindiaBackend/controllers/providerController.js)):

1. **Individual Doctor Registration (`registrationType: "doctor"`)**:
   - Creates/updates profile in `DoctorHospital` collection.
   - **Sync to `Doctor` collection**:
     - Upserts doctor slug: `dr-[name]-[userId]`.
     - Syncs name (`Dr. [Name]`), position, primary speciality, `allSpecialities`, experience, fee, hospital/clinic name, clinic address, city, phone, email, qualifications, timings, and availability.
   - **Sync Clinic to `Hospital` collection**:
     - Upserts clinic record so the doctor's clinic appears in the hospital directory (`/hospitals`).
   - **Sync to `Speciality` collection**:
     - Ensures each of the doctor's practice areas exists in the `Speciality` collection.
2. **Hospital Registration (`registrationType: "hospital"`)**:
   - Creates/updates profile in `DoctorHospital` collection.
   - **Sync to `Hospital` collection**:
     - Upserts hospital slug: `hosp-[facilityName]-[userId]`.
     - Syncs bed counts, ICU beds, operation theatres, accreditations (NABH, JCI, NABL), ambulance/emergency contacts, and address.
   - **Sync Roster to `Doctor` collection**:
     - Iterates through the hospital's doctor roster and upserts each doctor into `Doctor` collection, linking them to the hospital.
   - **Sync Departments to `Speciality` collection**:
     - Inserts the hospital's clinical departments into `Speciality`.
3. **Mongoose Schema Strictness Fix**:
   - Added `user` reference (`ref: "openSchema"`) and index (`{ user: 1 }`) to `hospitalSchema` in `models/Hospital.js` to ensure upsert operations complete cleanly without schema strictness errors.

---

### Feature 5: Real-Time Appointment Time Slot Locking

#### Overview
When a patient books an appointment for any doctor on a specific date and time slot, that slot is locked so no other patient can book the same time period.

#### Underlying Logic & Implementation

```mermaid
stateDiagram-v2
    [*] --> Available: Slot generated for Doctor on Date

    Available --> Locked_Confirmed: Patient books slot (status = "Confirmed")
    Locked_Confirmed --> Locked_InProgress: Doctor clicks "Start Consult" (status = "In-Progress")

    Locked_Confirmed --> Unlocked: Doctor or Patient clicks "Cancel" (status = "Cancelled")
    Locked_InProgress --> Unlocked: Doctor clicks "Mark Done" (status = "Completed")

    Unlocked --> Available: Slot immediately free for booking
    Unlocked --> [*]
```

1. **Lock Verification Endpoint (`GET /api/appointments/booked-slots`)**:
   - Query params: `doctorName`, `appointmentDate`, `doctorId`.
   - Queries `Appointment` collection where:
     - `doctorName` matches (case-insensitive regex, ignoring `"Dr."` prefix).
     - `appointmentDate` matches.
     - `status` is in `["Confirmed", "Scheduled", "In-Progress"]`.
   - Returns: `bookedSlots: ["10:30 AM", "02:00 PM"]`.
2. **Visual Locking in Patient UI (`BookingModal.jsx` & `DoctorProfile.jsx`)**:
   - Automatically polls locked slots whenever the appointment date is selected.
   - Any slot present in `bookedSlots` is:
     - Disabled (`disabled={isLocked}`).
     - Styled with `line-through`, red border, and reduced opacity.
     - Decorated with `🔒 Locked / Booked` indicator.
     - Unclickable; if currently selected, auto-switches to the next available slot.
3. **Backend Conflict Protection (`controllers/appointmentController.js`)**:
   - `POST /api/appointments` performs an atomic duplicate check before insertion:
     ```javascript
     const existingActiveAppointment = await Appointment.findOne({
       doctorName: new RegExp(cleanDoctorName, "i"),
       appointmentDate: appointmentDate.trim(),
       appointmentTime: appointmentTime.trim(),
       status: { $in: ["Confirmed", "Scheduled", "In-Progress"] },
     });
     if (existingActiveAppointment) {
       return res.status(409).json({
         success: false,
         message: "The appointment time slot is already booked and locked.",
       });
     }
     ```
4. **Slot Unlocking Lifecycle**:
   - **Doctor marks consultation "Completed"**: Doctor consults the patient and clicks **Mark Done** (`status: "Completed"`). The slot is no longer in the active lock list.
   - **Cancellation by either party**:
     - **Doctor cancels**: Status becomes `"Cancelled"`, `cancelledBy: "doctor"`.
     - **Patient cancels**: Status becomes `"Cancelled"`, `cancelledBy: "patient"`.
     - The slot is immediately unlocked for future bookings.

---

### Feature 6: Synchronized Doctor–Patient Live Connection

#### Overview
Doctors and patients share the exact same MongoDB `Appointment` collection in real time. Changes made by one party immediately reflect for the other.

#### Underlying Logic & Implementation
1. **Shared Database Record**:
   - An appointment stores `patient` (User ID), `patientName`, `patientPhone`, `doctor` (Doctor User ID), `doctorName`, `hospitalName`, `appointmentDate`, `appointmentTime`, `consultType`, `symptoms`, `status`, and `bookingId`.
2. **Doctor Live View (`DoctorDashboard.jsx`)**:
   - Calls `GET /api/appointments/doctor`.
   - Matches appointments assigned to the logged-in doctor by name, user ID, or hospital roster.
   - **Live Polling**: Background sync automatically checks every 6 seconds.
   - **Doctor Actions**:
     - **Start Consult**: Sets status to `In-Progress`.
     - **Mark Done**: Sets status to `Completed`, records `completedAt`, unlocks slot.
     - **Cancel**: Sets status to `Cancelled`, records `cancelledBy: "doctor"`, unlocks slot.
3. **Patient Live View (`ProfilePage.jsx`)**:
   - Calls `GET /api/appointments/my`.
   - Matches appointments booked by `patient: req.user._id`.
   - **Live Polling**: Background sync automatically checks every 6 seconds.
   - Reflects doctor status changes (`Confirmed` $\rightarrow$ `In-Progress` with pulsing badge $\rightarrow$ `Completed` with checkmark $\rightarrow$ `Cancelled`).
   - Patient can click **Cancel Appointment** at any time.

---

### Feature 7: Doctor Directory, Search & Multi-Criteria Filtering

#### Overview
Enables patients to discover doctors based on clinical specialization, hospital affiliation, location, and fees. Direct phone numbers are replaced with verified booking workflows.

#### Underlying Logic & Implementation
- **Filters (`DoctorList.jsx`)**:
  - Filter by Speciality (derived from active doctors in MongoDB).
  - Filter by Hospital (derived from active doctors in MongoDB).
  - Search query matching name, position, hospital, or city.
  - Sorting: Rating (top stars), Experience (years), Consultation Fee (low-to-high, high-to-low).
- **Privacy Enforcement**: Direct phone calling links (`tel:`) and call request modals have been removed. All appointments are channeled through the verified digital booking engine.

---

### Feature 8: Hospital Network & Medical Facilities

#### Overview
A searchable network of multi-speciality medical centres and regional hospital groups across India.

#### Underlying Logic & Implementation
- **Regional Grouping (`HospitalList.jsx`)**: Categorized into North, South, East, and West regional networks.
- **Facility Specifications**: Shows total beds, ICU capacity, modular operation theatres, 24x7 emergency contacts, ambulance lines, and accreditations (NABH, NABL, JCI).
- **Hospital Doctors Roster**: Hospital profile (`HospitalDetail.jsx`) lists all associated doctors who share the facility's central contact and appointments.

---

### Feature 9: Specialities & 4-Column Mega Menu

#### Overview
A dynamic medical mega menu and dedicated specialty explorer.

#### Underlying Logic & Implementation
- **4-Column Mega Menu (`SpecialistMegaMenu.jsx`)**: Rendered in the header navigation with categories like Cardiac Sciences, Oncology, Neurosciences, Orthopaedics, and Gastro Sciences.
- **Speciality Detail Pages (`SpecialistDetail.jsx`)**: Fetches procedures, conditions treated, doctor rosters, success rates, and FAQs directly from MongoDB Atlas.

---

### Feature 10: Patient Medical Records & Consultation Slips

#### Overview
Digital consultation slips and medical history tracking for registered patients.

#### Underlying Logic & Implementation
- **Medical Records Hub (`ProfilePage.jsx`)**:
  - Every confirmed or completed appointment automatically generates a verified Consultation Token and Slip.
  - Displays token ID (`APT-XXXXXX`), doctor name, department, consultation fee, date, time, and hospital OPD address.
  - Patients can review clinical summaries or print consultation slips directly from the browser (`window.print()`).

---

## 4. Database Schemas

### Appointment Schema (`models/Appointment.js`)
```javascript
{
  patient: { type: ObjectId, ref: "openSchema", required: true },
  patientName: { type: String, required: true },
  patientPhone: { type: String, required: true },
  patientEmail: { type: String, default: "" },
  doctor: { type: ObjectId, ref: "openSchema" },
  doctorId: { type: String, default: "" },
  doctorName: { type: String, required: true },
  doctorSpeciality: { type: String, default: "Specialist" },
  hospitalName: { type: String, default: "Hospital / Clinic" },
  appointmentDate: { type: String, required: true },
  appointmentTime: { type: String, required: true },
  consultType: { type: String, enum: ["hospital", "video", "clinic"], default: "hospital" },
  symptoms: { type: String, default: "" },
  status: { type: String, enum: ["Confirmed", "Scheduled", "In-Progress", "Completed", "Cancelled"], default: "Confirmed" },
  cancelledBy: { type: String, enum: ["patient", "doctor", "hospital", ""], default: "" },
  completedAt: { type: Date },
  bookingId: { type: String, unique: true, required: true },
  createdAt: { type: Date },
  updatedAt: { type: Date }
}
```

### Doctor Schema (`models/Doctor.js`)
```javascript
{
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  position: { type: String, default: "Consultant" },
  speciality: { type: String, required: true },
  allSpecialities: [String],
  experienceYears: { type: Number, default: 0 },
  consultationFee: { type: String, default: "₹1,500" },
  feeAmount: { type: Number, default: 1500 },
  rating: { type: Number, default: 4.8 },
  reviewsCount: { type: Number, default: 100 },
  hospital: { type: String, default: "" },
  hospitalName: { type: String, default: "" },
  clinicAddress: { type: String, default: "" },
  city: { type: String, default: "New Delhi" },
  phone: { type: String, default: "" },
  email: { type: String, required: true },
  availability: { type: String, default: "Mon - Sat (09:00 AM - 05:00 PM)" },
  education: [String],
  languages: [String],
  about: { type: String, default: "" },
  image: { type: String, default: "" },
  verified: { type: Boolean, default: true },
  user: { type: ObjectId, ref: "openSchema" }
}
```

### Hospital Schema (`models/Hospital.js`)
```javascript
{
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  shortName: { type: String, default: "" },
  group: { type: String, default: "" },
  city: { type: String, default: "" },
  state: { type: String, default: "" },
  address: { type: String, default: "" },
  phone: { type: String, default: "" },
  emergencyNumber: { type: String, default: "" },
  ambulancePhone: { type: String, default: "" },
  email: { type: String, default: "" },
  timings: { type: String, default: "" },
  about: { type: String, default: "" },
  bedsCount: { type: String, default: "" },
  icuBeds: { type: String, default: "" },
  operationTheatres: { type: String, default: "" },
  accreditations: [Mixed],
  specialities: [String],
  rating: { type: Number, default: 4.8 },
  bannerImage: { type: String, default: "" },
  user: { type: ObjectId, ref: "openSchema" }
}
```

---

## 5. API Reference & Endpoints

### Authentication & User Management
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/register` | Public | Registers a new user account (`patient`, `doctor`, `doctor/hospital`). |
| `POST` | `/api/login` | Public | Authenticates credentials and validates role-based permissions. |
| `POST` | `/api/logout` | Protected | Clears authentication cookies and invalidates session. |
| `GET` | `/api/me` | Protected | Returns the current user profile from MongoDB Atlas. |

### Appointments & Time Slot Locking
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/appointments/booked-slots` | Public | Returns array of currently locked slots for a doctor on a specific date. |
| `POST` | `/api/appointments` | Patient Only | Creates a booking and locks the time slot. Rejects duplicate slots with 409. |
| `GET` | `/api/appointments/my` | Patient Only | Returns all appointments booked by the authenticated patient. |
| `GET` | `/api/appointments/doctor` | Doctor Only | Returns all appointments assigned to the logged-in doctor/hospital. |
| `PUT` | `/api/appointments/:id/cancel` | Doctor / Patient | Cancels an appointment and unlocks the time slot. |
| `PUT` | `/api/appointments/:id/status` | Doctor Only | Updates status (`In-Progress`, `Completed`, `Cancelled`). Unlocks slot upon completion. |

### Healthcare Providers (Doctor & Hospital)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/provider` | Doctor Only | Saves provider profile and automatically syncs data into `Doctor`, `Hospital`, and `Speciality`. |
| `GET` | `/api/provider/me` | Doctor Only | Returns provider facility profile and doctor roster. |
| `GET` | `/api/doctors` | Patient / Public | Retrieves doctors with speciality, hospital, and rating filters. |
| `GET` | `/api/doctors/:id` | Patient / Public | Returns complete doctor profile and time slots. |
| `GET` | `/api/hospitals` | Patient / Public | Retrieves hospitals with regional, zone, and network filters. |
| `GET` | `/api/hospitals/:id` | Patient / Public | Returns hospital infrastructure details, doctors roster, and accreditations. |
| `GET` | `/api/specialities` | Patient / Public | Retrieves all medical specialties and sub-disciplines. |

---

## 6. Security & Privacy Safeguards

1. **Password Hashing**: Passwords are encrypted using `bcryptjs` with salt round `12`.
2. **Credential Projection**: Schemas enforce `select: false` on passwords to prevent accidental exposure in API queries.
3. **HTTP-Only Cookies**: Authentication cookies are flagged `httpOnly: true`, preventing XSS token tampering.
4. **CORS Whitelisting**: Strict origin validation configured for authorized clients with `credentials: true`.
5. **No Direct Calling**: Direct doctor phone numbers are masked to protect physician privacy and enforce digital appointment scheduling.
6. **Mongoose Strict Mode**: Models adhere to Mongoose strict mode schema validation.

---

## 7. Installation & Setup Guide

### Prerequisites
- Node.js (v18.x or later)
- MongoDB Atlas account or local MongoDB instance

### 1. Clone the Repositories
```bash
# Clone Frontend
git clone https://github.com/Golusingh2006/caresinindia.git
cd caresinindia

# Clone Backend
git clone https://github.com/Golusingh2006/vegapast-backend.git caresinindiaBackend
```

### 2. Configure Backend (`caresinindiaBackend`)
Create a `.env` file in `caresinindiaBackend`:
```env
PORT=8080
MONGO_URL=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/cIn?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_2026
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

Install dependencies and start the backend:
```bash
cd caresinindiaBackend
npm install
npm run dev
```
The server will start on `http://localhost:8080`.

### 3. Configure Frontend (`caresinindia`)
Create a `.env` file in `caresinindia`:
```env
VITE_API_URL=http://localhost:8080/api
```

Install dependencies and launch the frontend:
```bash
cd caresinindia
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 8. Git Repositories

- **Frontend Repository**: [github.com/Golusingh2006/caresinindia](https://github.com/Golusingh2006/caresinindia.git)
- **Backend Repository**: [github.com/Golusingh2006/vegapast-backend](https://github.com/Golusingh2006/vegapast-backend.git)

---

Developed with ❤️ for healthcare access across India.
