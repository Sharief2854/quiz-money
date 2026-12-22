# 🏆 SkillArena — Student Task & Competition Platform

SkillArena is a full-stack competition and skill evaluation portal for hosting timed programming challenges, technical quizzes, and project submission tournaments with live leaderboards, Razorpay payments, automated refunds and prize payouts, escrow tracking, and a **Zero-Default-Trust Host Admin Access Delegation** system.

---

## 🌟 Key Capabilities & Features

### 👑 1. Chief Super Administrator Console (`/super-admin`)
- **Executive Real-Time Analytics**: Tracks platform earnings, direct refund amounts, total prize payouts, active prize escrow, and net revenue.
- **Centralized Access & Delegation Hub (`/super-admin/access-control`)**: Granular permission toggles per Host Admin (`canViewStudents`, `canManageContests`, `canCreateContests`, `canViewTransactions`, `canDeclareWinners`, `canManageWallets`) and bulk contest delegation.
- **Contest Lifecycle Management**: Draft, schedule start dates & times, set entry fees and prize pools, and publish Quiz, Coding, and Template tournaments.
- **Host Admin Provisioning & Governance**: Create Host Admin accounts, toggle active/suspended statuses, and inspect assigned competitions.
- **Direct Refund & Prize Settlement**: Batch refunds to participants and 1st-place winner prize payouts.
- **Live Transaction Audit Feed**: Real-time log of entries, payouts, wallet adjustments, and refunds.

### 🛡️ 2. Host Administrator Workspace (`/dashboard` for `role: 'admin'`)
- **Executive Layout (Left Sidebar + Top Navbar)**: Matches the Super Admin console while scoped strictly to delegated competitions.
- **Zero-Default-Trust Gating**: Host Admins start with zero default permissions and zero visible contests until explicitly authorized by the Super Admin.
- **Contest Submissions & Grading**: Inspect student submissions and declare winners for delegated tournaments *(editing contest settings remains Super Admin-only)*.
- **Scoped Contest Analytics**: Metrics and financial totals computed strictly from assigned tournaments.

### 🎓 3. Student Competitor Arena (`/dashboard` for `role: 'customer'`)
- **Live Tournament Discovery**: Browse upcoming and live competitions with start schedules, entry fees, and prize pools.
- **Interactive Task Formats**: Timed Quizzes, Coding Challenges, and Template/Project Upload tasks.
- **Live Leaderboards & Podium**: Top 3 podium, participant rankings, scores, and completion durations.
- **Razorpay & Wallet Payments**: Pay via Razorpay (UPI/Card/NetBanking) or wallet balance, request winnings withdrawals, and view transaction receipts.
- **Starter Welcome Bonus**: ₹100 welcome wallet credit upon student registration.

---

## 🏗️ System Architecture & Tech Stack

```mermaid
graph TD
    Client[⚛️ React 19 Frontend - Vercel] <-->|HTTPS + Session Cookies| Server[🚀 Express API - Render]
    Server <-->|Mongoose + MongoStore| DB[(🍃 MongoDB / MongoDB Atlas)]
    Server <-->|Orders, Refunds, Verification| Razorpay[💳 Razorpay API]
    Server <-->|OAuth2 Verification| Google[🔑 Google OAuth]
    Server <-->|Transactional Email API| Brevo[📧 Brevo v3 API]
```

- **Frontend (`client/`)**: React 19, Vite 8, React Router 7, Material UI 9, Tailwind CSS 4, Axios (`withCredentials: true`), `@react-oauth/google`
- **Backend (`server/`)**: Node.js (`>=20.19.0`), Express 4, MongoDB & Mongoose 8, `express-session` + `connect-mongo`, `bcryptjs`, `razorpay`, `google-auth-library`

---

## 📂 Project Structure

```text
money/
├── .gitignore
├── README.md
├── render.yaml                     # Render Blueprint for backend Web Service
├── client/                         # React + Vite frontend (deploy to Vercel)
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── README.md
│   ├── vercel.json                 # SPA catch-all rewrite for React Router
│   ├── vite.config.js              # Local /api proxy -> http://localhost:5000
│   └── src/
│       ├── components/             # admin, auth, common, contests, landing, student, superadmin
│       ├── context/                # AuthContext, SnackbarContext
│       ├── pages/                  # Landing, Login, Register, Dashboards, Arena, Transactions
│       └── services/api.js         # Axios client (uses VITE_API_URL or /api)
└── server/                         # Node.js + Express REST API (deploy to Render)
    ├── .env.example
    ├── .gitignore
    ├── package.json
    ├── server.js                   # Express app, dynamic CORS, sessions, health check
    ├── config/
    │   ├── db.js                   # MongoDB connection
    │   └── sessionConfig.js        # Production/dev HTTPS cookie & proxy configuration
    ├── controllers/                # auth, contest, customer, payment, superAdmin
    ├── middleware/                 # Session & RBAC guards (protect, adminOnly, superAdminOnly)
    ├── models/                     # Contest, Enrollment, Otp, Submission, Transaction, User
    ├── routes/                     # auth, contest, customer, payment, superAdmin
    └── utils/                      # emailService (Brevo), sessionHelper, seedUsers
```

---

## 🚀 Local Development Setup

### Prerequisites
- **Node.js**: `>=20.19.0` (required by Vite 8)
- **MongoDB**: Local MongoDB (`mongodb://127.0.0.1:27017`) or MongoDB Atlas URI

### 1. Backend Setup (`server/`)
```bash
cd server
npm install
cp .env.example .env
```
Edit `server/.env` with your local values (MongoDB URI, Brevo key, Razorpay test keys, Google Client ID), then start the server:
```bash
npm run dev   # Development (nodemon)
# or
npm start     # Standard start
```
Backend runs at `http://localhost:5000` (health check: `GET http://localhost:5000/api/health`).

### 2. Frontend Setup (`client/`)
```bash
cd client
npm install
cp .env.example .env
```
Leave `VITE_API_URL` empty locally so Vite proxies `/api/*` to `http://localhost:5000`. Set `VITE_GOOGLE_CLIENT_ID` if testing Google OAuth, then run:
```bash
npm run dev
```
Frontend runs at `http://localhost:5173`.

---

## ☁️ Production Deployment Guide (Backend on Render + Frontend on Vercel)

### Step 1: Prepare MongoDB Atlas
1. Create a free MongoDB Atlas cluster and database user.
2. Under **Network Access**, allow connections from Render (e.g. `0.0.0.0/0` unless using static Render outbound IPs).
3. Copy your connection string (`mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/competition_portal?retryWrites=true&w=majority`).

---

### Step 2: Deploy Backend on **Render**

You can deploy either via the included [`render.yaml`](file:///d:/sharief/Projects/money/render.yaml) Blueprint or manually as a **Web Service**:

- **Root Directory**: `server`
- **Runtime**: `Node`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Health Check Path**: `/api/health`

Configure these **Environment Variables** in Render:

| Variable | Required | Value / Notes |
| :--- | :--- | :--- |
| `NODE_ENV` | Yes | `production` |
| `MONGO_URI` | Yes | MongoDB Atlas connection string |
| `SESSION_SECRET` | Yes | Long random secret string (32+ chars) |
| `CLIENT_URL` | Yes | Your Vercel production URL, e.g. `https://your-app.vercel.app` (supports comma-separated list) |
| `ALLOW_VERCEL_PREVIEWS` | Optional | `true` to allow `https://*.vercel.app` preview branches |
| `BREVO_API_KEY` | Yes (for OTP/emails) | Brevo v3 API key |
| `BREVO_SENDER_EMAIL` | Yes (for OTP/emails) | Verified sender email in Brevo |
| `BREVO_SENDER_NAME` | Optional | `SkillArena Portal` |
| `GOOGLE_CLIENT_ID` | Optional | Google OAuth Web Client ID |
| `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth Web Client Secret |
| `RAZORPAY_KEY_ID` | Yes (for payments) | Razorpay Key ID (`rzp_test_...` or `rzp_live_...`) |
| `RAZORPAY_KEY_SECRET` | Yes (for payments) | Razorpay Key Secret |
| `SEED_DEFAULT_USERS` | Optional | `true` (default) or `false` to skip seeding demo accounts |

> [!TIP]
> After Render finishes deploying, open `https://<your-render-service>.onrender.com/api/health` and verify `"status": "ok"` and `"dbConnected": true`.

---

### Step 3: Deploy Frontend on **Vercel**

1. Import your GitHub repository in **Vercel** (`Add New... -> Project`).
2. Configure **Project Settings**:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Configure **Environment Variables** in Vercel:

| Variable | Required | Value / Notes |
| :--- | :--- | :--- |
| `VITE_API_URL` | Yes | Your Render backend URL, e.g. `https://your-render-service.onrender.com` |
| `VITE_GOOGLE_CLIENT_ID` | Optional | Same Google OAuth Client ID configured on the backend |

4. Deploy! [`client/vercel.json`](file:///d:/sharief/Projects/money/client/vercel.json) automatically handles React Router client-side routing (`/(.*) -> /index.html`).

---

### Step 4: Post-Deploy Checklist

1. **Link CORS on Render**: Once Vercel gives you a live domain (e.g. `https://quiz-money.vercel.app`), set `CLIENT_URL=https://quiz-money.vercel.app` (no trailing slash) in Render's Environment Variables and redeploy/restart the Render service.
2. **Google OAuth Origins**: In Google Cloud Console -> *Credentials*, add your Vercel URL (`https://quiz-money.vercel.app`) under **Authorized JavaScript origins**.
3. **Brevo Outbound IP Security**: Render services use dynamic outbound IP addresses. In Brevo Dashboard -> *Security -> Authorized IPs*, disable IP restriction (or allow Render's outbound ranges) so OTP and admin welcome emails are not rejected with `unauthorized`.
4. **Cross-Origin Session Cookies (Safari / Incognito Note)**:
   - Production sessions use `HttpOnly; Secure; SameSite=None` cookies with `trust proxy` enabled on Render.
   - If you need cookies to work in browsers that strictly block all third-party cookies (such as Safari with *Prevent cross-site tracking* enabled), add a `/api/(.*)` rewrite rule in [`client/vercel.json`](file:///d:/sharief/Projects/money/client/vercel.json) before the `/(.*)` catch-all pointing to `https://<your-render-service>.onrender.com/api/$1` and leave `VITE_API_URL` unset on Vercel so requests stay first-party.

---

## 👥 Pre-Seeded Default Accounts

When `SEED_DEFAULT_USERS` is not `'false'`, these accounts are seeded on initial DB connection:

| Role | Email | Password | Default Privileges |
| :--- | :--- | :--- | :--- |
| **👑 Super Admin** | `superadmin@contest.com` | `password123` | Full platform governance, escrow metrics, admin provisioning, and access delegation |
| **🛡️ Host Admin** | `admin@contest.com` | `password123` | Zero default access until delegated contests/permissions by Super Admin |
| **🎓 Alex Student** | `student@contest.com` | `password123` | ₹250 wallet balance + ₹50 winning balance |

---

## 📡 API Endpoint Overview

### Health (`/api/health`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Service status JSON | Public |
| `GET` | `/api/health` | API, DB connection, and session health check | Public |

### Authentication (`/api/auth`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/send-otp` | Send 6-digit registration OTP via Brevo | Public |
| `POST` | `/api/auth/verify-otp-register` | Verify OTP and create student account | Public |
| `POST` | `/api/auth/google` | Google OAuth2 sign-in / onboarding | Public |
| `POST` | `/api/auth/register` | Standard registration endpoint | Public |
| `POST` | `/api/auth/login` | Authenticate user & create single active session | Public |
| `GET` | `/api/auth/me` | Fetch active user session & permissions | Protected |
| `POST` | `/api/auth/logout` | Destroy active session & clear cookie | Public / Protected |

### Super Admin (`/api/super-admin`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/super-admin/dashboard-stats` | Live platform analytics, escrow, and audit feed | Super Admin |
| `GET` | `/api/super-admin/admins` | List all Host Admins and delegated contests | Super Admin |
| `POST` | `/api/super-admin/admins` | Create new Host Admin | Super Admin |
| `PUT` | `/api/super-admin/admins/:id/permissions` | Update Host Admin granular permissions & contests | Super Admin |
| `PATCH` | `/api/super-admin/admins/:id/toggle-status` | Activate or suspend Host Admin | Super Admin |

### Customers / Students (`/api/customers`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/customers` | List student accounts | Super Admin / Permitted Admin |
| `PATCH` | `/api/customers/:id/toggle-status` | Activate or suspend student account | Super Admin / Permitted Admin |
| `POST` | `/api/customers/:id/adjust-wallet` | Credit or debit student wallet balance | Super Admin / Permitted Admin |

### Contests (`/api/contests`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/contests` | List published or managed contests | Public / Staff |
| `GET` | `/api/contests/my-contests` | Student enrolled contests | Protected |
| `GET` | `/api/contests/admin/stats` | Scoped analytics for assigned contests | Admin / Super Admin |
| `GET` | `/api/contests/:id` | Get contest details & submissions | Public / Protected |
| `GET` | `/api/contests/:id/leaderboard` | Get Top 3 rankers and full leaderboard | Public / Protected |
| `POST` | `/api/contests` | Create a new contest | Super Admin / Permitted Admin |
| `PUT` | `/api/contests/:id` | Edit contest configuration & task content | Super Admin |
| `PATCH` | `/api/contests/:id/publish` | Toggle contest `PUBLISHED` / `DRAFT` status | Super Admin / Assigned Admin |
| `PATCH` | `/api/contests/:id/assign-admin` | Delegate contest access to Host Admin(s) | Super Admin |
| `DELETE` | `/api/contests/:id` | Delete contest and related records | Super Admin |
| `POST` | `/api/contests/:id/start` | Start contest attempt & timer | Enrolled Student |
| `POST` | `/api/contests/:id/submit` | Submit quiz/coding/template solution | Enrolled Student |
| `POST` | `/api/contests/:id/declare-winner` | Crown winner & settle prize pool | Super Admin / Permitted Admin |

### Payments & Escrow (`/api/payments`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/payments/create-order` | Create Razorpay order for contest entry | Protected |
| `POST` | `/api/payments/verify-payment` | Verify Razorpay HMAC signature & enroll | Protected |
| `POST` | `/api/payments/pay-with-wallet` | Pay entry fee using wallet balance | Protected |
| `POST` | `/api/payments/withdraw-winnings` | Request withdrawal of winning balance | Protected |
| `GET` | `/api/payments/my-transactions` | Get student transaction history | Protected |
| `GET` | `/api/payments/admin/all-transactions` | Get audit ledger across platform / assigned contests | Admin / Super Admin |
| `POST` | `/api/payments/refund-enrollment` | Refund single student enrollment | Admin / Super Admin |
| `POST` | `/api/payments/refund-contest/:contestId` | Batch refund all enrolled participants | Admin / Super Admin |

---

## 🔒 Security & Production Notes
- **Zero-Default-Trust RBAC**: Host Admins receive zero default access until granted explicitly by the Super Admin.
- **Single Active Session Enforcement**: Logging in from a new device invalidates prior sessions unless cancelled.
- **Never Commit Secrets**: Keep `.env` files local; commit only `.env.example` templates.
