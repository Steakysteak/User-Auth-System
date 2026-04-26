# Secure User Authentication System — Architecture

**Live URL:** `https://user-auth-system-dun.vercel.app`

---

## Overview

A full-stack authentication system built with **Next.js App Router**, **MongoDB**, and **JWT**. It supports user registration, login, protected routes, and automatic session refresh — all without any server-side session storage (stateless / non-sticky).

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Database | MongoDB via Mongoose |
| Auth Tokens | JWT (jsonwebtoken) |
| Password Hashing | bcryptjs (12 salt rounds) |
| Input Validation | Zod |
| Language | TypeScript |

---

## Project Structure

```
user-auth-sys/
├── middleware.ts                    ← server-level route protection 
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/route.ts      ← validates credentials, sets both token cookies
│   │   │   ├── logout/route.ts     ← clears both token cookies
│   │   │   ├── refresh/route.ts    ← issues new access token via refresh cookie
│   │   │   └── register/route.ts  ← creates user with hashed password
│   │   └── users/
│   │       └── me/route.ts         ← returns current user (reads accessToken cookie)
│   ├── dashboard/page.tsx          ← protected page, uses useAuth hook
│   ├── login/page.tsx              ← login form
│   ├── register/page.tsx           ← registration form
│   └── page.tsx                    ← root, redirects to /login
├── lib/
│   ├── hooks/
│   │   └── useAuth.ts              ← React hook: fetches user, handles auto-refresh 
│   ├── modules/
│   │   ├── auth/auth.service.ts    ← core auth logic (register, login, refresh, verify)
│   │   └── users/
│   │       ├── user.model.ts       ← Mongoose schema
│   │       └── user.repository.ts ← database access layer
│   ├── utils/
│   │   ├── jwt.ts                  ← token generation and verification
│   │   └── withErrorHandler.ts    ← API route error wrapper
│   └── mongodb.ts                  ← DB connection with pooling
```

---

## Architecture Pattern

```
Request → middleware.ts → API Route Handler → Service Layer → Repository → MongoDB
```

| Layer | File | Responsibility |
|---|---|---|
| Middleware | middleware.ts | Block unauthenticated requests at the server edge |
| Route Handler | app/api/.../route.ts | Parse request, call service, return response |
| Service | auth.service.ts | Business logic (hash, compare, sign, verify) |
| Repository | user.repository.ts | All database reads and writes |
| Model | user.model.ts | MongoDB schema definition |

---

## Authentication Flow

### Registration

```
User submits form
  → POST /api/auth/register
  → Zod validates input
  → Check email not already taken
  → Hash password with bcryptjs (12 rounds)
  → Save user to MongoDB
  → Return sanitized user object (no password)
```

### Login

```
User submits form
  → POST /api/auth/login
  → Zod validates input
  → Look up user by email
  → bcryptjs.compare() verifies password
  → Generate access token  (JWT, 1 min default if no env variable provided)
  → Generate refresh token (JWT, 5 min default if no env variable provided)
  → Set BOTH as HTTP-only cookies on the response
  → Return { message: "Login successful" }
  → Client redirects to /dashboard
```

### Accessing a Protected Page

```
Browser navigates to /dashboard
  → middleware.ts runs on the server
  → Checks for accessToken cookie
  → Cookie missing → redirect to /login
  → Cookie present → allow request through

Page renders → useAuth hook runs
  → GET /api/users/me  (cookie sent automatically by browser)
  → Server reads accessToken from cookie
  → Verifies JWT signature
  → Fetches user record from MongoDB
  → Returns user object (no password)
  → Dashboard displays user details
```

### Automatic Token Refresh

```
useAuth calls GET /api/users/me
  → 401 response (access token expired)
  → useAuth calls POST /api/auth/refresh
      → Server reads refreshToken cookie
      → Verifies refresh JWT
      → Issues new access token
      → Sets new accessToken cookie on response
  → useAuth retries GET /api/users/me
  → Success — user data returned, page renders normally
```

If the refresh token is also expired/missing, the user is redirected to `/login`.

### Logout

```
User clicks Logout
  → useAuth.logout() calls POST /api/auth/logout
  → Server sets accessToken  cookie with maxAge: 0  (deleted)
  → Server sets refreshToken cookie with maxAge: 0  (deleted)
  → Client redirects to /login
```

---

## Token Design

| Token | Expiry | Transport | Purpose |
|---|---|---|---|
| Access Token | 1 min | HTTP-only cookie | Authenticate every API request |
| Refresh Token | 5 min | HTTP-only cookie | Obtain a new access token silently |

**Why JWT?** The server encodes the user's `userId` and `email` into the token and signs it. On every request the server just verifies the signature — no session lookup in the database. This means the system is **stateless (non-sticky)**: any server instance can validate any token using only the secret key.

**Why HTTP-only cookies instead of localStorage?** HTTP-only cookies are invisible to JavaScript. Even if a malicious script is injected via XSS, it cannot read or steal the tokens. localStorage does not have this protection.

---

## Security Decisions

| Decision | Reason |
|---|---|
| bcryptjs with 12 salt rounds | Slow by design — resists brute force and rainbow tables |
| Separate secrets for access and refresh tokens | Compromise of one does not compromise the other |
| Short access token lifetime (15 min) | Limits the damage window if a token were ever exposed |
| HTTP-only cookies for both tokens | Tokens are invisible to JavaScript — XSS safe |
| `sameSite: strict` on cookies | Cookies only sent from same-site requests — CSRF safe |
| `secure: true` in production | Cookies only sent over HTTPS in production |
| Generic "Invalid credentials" error | Does not reveal whether an email exists (enumeration prevention) |
| Zod validation on all API routes | Malformed input is rejected before reaching business logic |
| `UserResponse` interface (no password field) | Password hash is structurally excluded from every API response |

---

## API Reference

### POST `/api/auth/register`

**Request body:**
```json
{
  "email": "user@example.com",
  "password": "secret123",
  "preferredNickname": "johndoe",
  "age": 25,
  "dateOfBirth": "1999-03-15"
}
```
`preferredNickname`, `age`, and `dateOfBirth` are optional.

**Response 201:**
```json
{
  "user": { "id": "...", "email": "user@example.com", "createdAt": "..." },
  "message": "User registered successfully"
}
```

---

### POST `/api/auth/login`

**Request body:**
```json
{ "email": "user@example.com", "password": "secret123" }
```

**Response 200** + sets `accessToken` and `refreshToken` HTTP-only cookies:
```json
{ "message": "Login successful" }
```

---

### POST `/api/auth/refresh`

No body needed — reads `refreshToken` cookie automatically.

**Response 200** + sets new `accessToken` cookie:
```json
{ "message": "Token refreshed successfully" }
```

---

### POST `/api/auth/logout`

No body needed.

**Response 200** + clears both cookies:
```json
{ "message": "Logged out successfully" }
```

---

### GET `/api/users/me`

No headers needed — reads `accessToken` cookie automatically.

**Response 200:**
```json
{
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "preferredNickname": "johndoe",
    "age": 25,
    "dateOfBirth": "1999-03-15",
    "createdAt": "2025-04-26T10:00:00Z",
    "updatedAt": "2025-04-26T10:00:00Z"
  }
}
```

---

## Environment Variables

Create `.env.local` in the project root:

```env
MONGODB_URI=mongodb://localhost:27017/user-auth-db
JWT_SECRET=<strong-random-string>
JWT_REFRESH_SECRET=<different-strong-random-string>
ACCESS_TOKEN_EXPIRY_SECONDS=60
REFRESH_TOKEN_EXPIRY_SECONDS=300
```

Generate secrets with: `openssl rand -hex 32`

| Variable | Example | Description |
|---|---|---|
| `MONGODB_URI` | `mongodb://localhost:27017/user-auth-db` | MongoDB connection string |
| `JWT_SECRET` | `fb5db192...` | Secret used to sign access tokens |
| `JWT_REFRESH_SECRET` | `93555860...` | Secret used to sign refresh tokens (must differ from JWT_SECRET) |
| `ACCESS_TOKEN_EXPIRY_SECONDS` | `60` | Access token lifetime in seconds (default: 60) |
| `REFRESH_TOKEN_EXPIRY_SECONDS` | `300` | Refresh token lifetime in seconds (default: 300) |

---

## Running the Project

```bash
npm install
npm run dev
# Visit http://localhost:3000
```

Requires MongoDB running locally or a connection string pointing to MongoDB Atlas.
