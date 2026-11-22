# Full-Stack Authentication & UI Integration Documentation

This document provides a technical overview of the recent changes implemented across the frontend ([`careinindia/caresinindia`](file:///c:/Users/singh/OneDrive/Desktop/careinindia/caresinindia)) and backend ([`caresinindiaBackend`](file:///C:/Users/singh/OneDrive/Desktop/caresinindiaBackend)) services.

---

## 1. System Architecture & Authentication Flow

The application uses a hybrid authentication model: the backend issues a JSON Web Token (JWT) on successful registration or login, delivered both as an **HTTP-only cookie** (for secure cross-site requests) and as a **bearer token in the JSON payload** (stored in `localStorage` for client-side API requests).

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend as Frontend (Vite + React)
    participant Backend as Backend (Express API :8080)
    participant DB as MongoDB (:27017)

    %% Registration
    Note over User,DB: Registration Flow
    User->>Frontend: Enters Name, Email, Contact, Password, Role
    Frontend->>Frontend: Client-side validation (10-digit phone, min 8 chars password, match check)
    Frontend->>Backend: POST /api/register { name, email, contact, password, role }
    Backend->>DB: Check if email or contact exists
    alt Already exists
        DB-->>Backend: Existing record found
        Backend-->>Frontend: 409 Conflict ("Email or Contact is already registered")
        Frontend-->>User: Displays error banner
    else New user
        Backend->>Backend: Hash password with bcryptjs (salt 12)
        Backend->>DB: User.create(...)
        Backend->>Backend: Sign JWT token (expires 1 day)
        Backend-->>Frontend: 201 Created + Set-Cookie ("token") + JSON { token, user }
        Frontend->>Frontend: Save token & user in localStorage
        Frontend-->>User: Success banner & redirect to /login
    end

    %% Login
    Note over User,DB: Login Flow
    User->>Frontend: Enters Email & Password
    Frontend->>Backend: POST /api/login { email, password, role }
    Backend->>DB: User.findOne({ email }).select("+password")
    alt Invalid credentials
        Backend-->>Frontend: 401 Unauthorized ("Invalid email or password")
        Frontend-->>User: Displays error banner
    else Valid credentials
        Backend->>Backend: bcrypt.compare(password, hash) == true
        Backend->>Backend: Sign JWT token
        Backend-->>Frontend: 200 OK + Set-Cookie ("token") + JSON { token, user }
        Frontend->>Frontend: Save token & user in localStorage
        Frontend-->>User: Success banner & redirect to /
    end
```

---

## 2. Frontend Changes (`careinindia/caresinindia`)

### 2.1 Responsive Form Layout & Styling (`Register.jsx`)
[Register.jsx](file:///c:/Users/singh/OneDrive/Desktop/careinindia/caresinindia/register/Register.jsx) was updated to support a responsive multi-column layout without compromising the glassmorphism visual theme:

- **Breakpoints & Columns**:
  - **Large Screens (`lg:` $\ge$ 1024px)**: 3 columns (`lg:grid-cols-3`):
    - Row 1: Full Name, Email Address, Contact Number
    - Row 2: Password, Confirm Password, Role Selection
  - **Tablets / Medium Screens (`sm:` & `md:` 640px–1023px)**: 2 columns (`sm:grid-cols-2`).
  - **Mobile Screens (`< sm` < 640px)**: 1 column (`grid-cols-1`).
- **Container Sizing**: Upgraded card from fixed `max-w-md` to responsive `max-w-md sm:max-w-2xl lg:max-w-5xl`.
- **Field Height & Top Alignment**: Added uniform height `h-12` and `items-start` grid alignment so all fields, labels, and toggles remain aligned regardless of error helper text.
- **Submit Button**: Set to `col-span-full` (`col-span-1 sm:col-span-2 lg:col-span-3`).

### 2.2 API Client Configuration (`src/services/api.js`)
[api.js](file:///c:/Users/singh/OneDrive/Desktop/careinindia/caresinindia/src/services/api.js) was configured to manage backend communication:

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach Authorization header if token exists in localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
```

### 2.3 Environment & Proxy Configuration
- **[`.env`](file:///c:/Users/singh/OneDrive/Desktop/careinindia/caresinindia/.env)**: Created environment variable:
  ```env
  VITE_API_URL=http://localhost:8080/api
  ```
- **[`vite.config.js`](file:///c:/Users/singh/OneDrive/Desktop/careinindia/caresinindia/vite.config.js)**: Updated proxy destination from legacy port `5000` to backend port `8080`:
  ```javascript
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:8080",
        changeOrigin: true,
        secure: false,
      },
    },
  }
  ```

### 2.4 Login Integration (`Login.jsx`)
[Login.jsx](file:///c:/Users/singh/OneDrive/Desktop/careinindia/caresinindia/register/Login.jsx) was upgraded from a static mock form to a functional auth component:
- Handles `onSubmit` via `api.post('/login', { email, password, role })`.
- Provides reactive UI feedback with loading spinners (`Signing In...`), disable states, and dismissible error and success alert banners.
- Persists user info and JWT token into `localStorage`.
- Smoothly redirects authenticated users to the home page (`/`).

---

## 3. Backend Changes (`C:\Users\singh\OneDrive\Desktop\caresinindiaBackend`)

### 3.1 Server Entry Point (`server.js`)
[server.js](file:///C:/Users/singh/OneDrive/Desktop/caresinindiaBackend/server.js) was constructed to configure Express middleware and routes:
- **Environment Loading**: Explicitly loads `.env` using `path.join(__dirname, '.env')` to prevent working-directory mismatches.
- **CORS Setup**: Enables cross-origin requests from `http://localhost:5173`, `http://127.0.0.1:5173`, and `CLIENT_URL` with `credentials: true`.
- **Parsing Middleware**: Includes `express.json()`, `express.urlencoded({ extended: true })`, and `cookieParser()`.
- **Route Mounting**: Routes are mounted at both `/api/auth` and `/api` for convenience.
- **Health Check**: Added `GET /api/health` returning server status and UTC timestamps.
- **Global Error Handling**: Catches unhandled errors and returns structured JSON responses.

### 3.2 Database Schema (`models/OpenScheema.js`)
[OpenScheema.js](file:///C:/Users/singh/OneDrive/Desktop/caresinindiaBackend/models/OpenScheema.js) was modified to resolve critical schema bugs:
- **Syntax Fix**: Resolved unquoted `default: patient` ReferenceError by changing it to `"patient"`.
- **Contact Field**: Ensured `contact` is captured as a required, unique string.
- **Role Enum**: Expanded enum to accept `["patient", "user", "doctor", "doctor/hospital", "admin"]`.
- **Password Selection**: Ensured `password` uses `select: false` to prevent accidental credential leakage in queries.

### 3.3 Auth Controller (`controllers/cINcontroller.js`)
[cINcontroller.js](file:///C:/Users/singh/OneDrive/Desktop/caresinindiaBackend/controllers/cINcontroller.js) was overhauled to fix structural bugs:
- **Closure Scope Fix**: Closed `exports.register` properly. Previously, `login`, `logout`, and `getMe` were declared inside `register`'s block, rendering them unreachable.
- **Validation**:
  - Requires `name`, `email`, `contact`, and `password`.
  - Validates email syntax via regular expression.
  - Enforces 10-digit mobile number format.
  - Enforces minimum 8-character password length.
- **Duplicate Prevention**: Explicitly checks for pre-existing email or contact before attempting insertion, returning `409 Conflict`.
- **Password Security**: Uses `bcrypt.hash(password, 12)`.
- **Token Delivery**: Issues JWTs and sets an HTTP-only cookie with `sameSite: "lax"`, while also returning the token in the JSON body for client portability.

### 3.4 Authentication Middleware (`middleware/auth.js`)
[auth.js](file:///C:/Users/singh/OneDrive/Desktop/caresinindiaBackend/middleware/auth.js) was created to secure protected routes:
- Inspects both `req.cookies.token` and `req.headers.authorization` (`Bearer <token>`).
- Decodes JWT and validates that the corresponding user still exists in MongoDB.
- Attaches authenticated user document to `req.user`.

### 3.5 Routes (`routes/authRoutes.js`)
[authRoutes.js](file:///C:/Users/singh/OneDrive/Desktop/caresinindiaBackend/routes/authRoutes.js) defines endpoint bindings:
| Method | Endpoint | Protection | Description |
|---|---|---|---|
| `POST` | `/api/register` (or `/api/auth/register`) | Public | Creates a new user account and returns token |
| `POST` | `/api/login` (or `/api/auth/login`) | Public | Authenticates credentials and returns token |
| `POST` | `/api/logout` (or `/api/auth/logout`) | Public | Clears authentication cookie |
| `GET` | `/api/me` (or `/api/auth/me`) | Protected | Returns profile of currently authenticated user |

---

## 4. API Specification & Payloads

### 4.1 Registration
- **Endpoint**: `POST /api/register`
- **Request Body**:
  ```json
  {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "contact": "9876543210",
    "password": "securePassword123",
    "role": "patient"
  }
  ```
- **Response (`201 Created`)**:
  ```json
  {
    "success": true,
    "message": "Registration Successful!",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "6af61e01c0d86b07d45a50ea",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "contact": "9876543210",
      "role": "patient"
    }
  }
  ```

### 4.2 Login
- **Endpoint**: `POST /api/login`
- **Request Body**:
  ```json
  {
    "email": "jane@example.com",
    "password": "securePassword123"
  }
  ```
- **Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "message": "Login Successful!",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "6af61e01c0d86b07d45a50ea",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "contact": "9876543210",
      "role": "patient"
    }
  }
  ```

---

## 5. Verification & Testing Results

- **End-to-End Registration & Login Test**: Verified via HTTP execution against active MongoDB on `mongodb://127.0.0.1:27017/cIn`.
- **Validation Handling**: Verified `400 Bad Request` returned for invalid mobile numbers (< 10 digits) or passwords (< 8 chars).
- **Conflict Handling**: Verified `409 Conflict` returned on duplicate email / contact registration attempts.
- **Unauthorized Handling**: Verified `401 Unauthorized` returned on incorrect passwords or unregistered emails.
- **Frontend Build**: `vite build` completed successfully with 0 errors.
- **Linter**: `oxlint` executed cleanly on updated auth files with 0 syntax or runtime errors.

---

## 6. How to Run the Environment

1. **Start MongoDB**:
   Ensure MongoDB service is running (default port `27017`).
2. **Start Backend**:
   ```bash
   cd "C:\Users\singh\OneDrive\Desktop\caresinindiaBackend"
   npm run dev
   ```
   *Server listens on `http://localhost:8080`*
3. **Start Frontend**:
   ```bash
   cd "C:\Users\singh\OneDrive\Desktop\careinindia\caresinindia"
   npm run dev
   ```
   *Vite server opens on `http://localhost:5173`*

