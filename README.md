# 🎟️ Event Hive — Event Management & Ticketing REST API

A production-style REST API for creating, discovering and booking events, built with **Express 5**, **TypeScript**, **PostgreSQL** and **Zod**. It implements JWT authentication, role-based access control (organizer / attendee), strict request validation, and business rules around seat availability and booking lifecycle.

**🔗 Links**

| Resource                            | URL                                                                                                        |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 🌐 **Live Deployment**              | [https://event-hive-b8-a2.onrender.com/](https://event-hive-b8-a2.onrender.com/)                            |
| 📦 **GitHub Repository**            | [https://github.com/nowhere7148-hash/event-hive-b8-a2](https://github.com/nowhere7148-hash/event-hive-b8-a2) |
| 🎥 **Interview / Explanation Video**| [Google Drive](https://drive.google.com/drive/folders/12nocUW-p8y9eWK5zSgEO1nF8_Tpj5JpJ?usp=drive_link)     |

> **Live API base URL:** `https://event-hive-b8-a2.onrender.com/api/v1`
>
> ⏱️ The free Render instance may cold-start after a period of inactivity — the first request can take a few seconds.

---

## 📑 Table of Contents

- [Project Overview](#-project-overview)
- [Tech Stack](#-tech-stack)
- [Features](#-features)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Database Schema](#-database-schema)
- [API Conventions](#-api-conventions)
- [API Endpoints](#-api-endpoints)
  - [Health](#️-health)
  - [Auth](#-auth)
  - [Events](#-events)
  - [Bookings](#-bookings)
- [Error Handling](#-error-handling)
- [Available Scripts](#-available-scripts)
- [Deploying to Render](#️-deploying-to-render)

---

## 🚀 Project Overview

**Event Hive** is a backend API that powers an event ticketing platform. Organizers can publish events with a title, description, category, date, location, seat count and price. Attendees can browse and search events, then book a number of tickets. The system automatically tracks available seats, calculates the total price, and enforces rules such as:

- You cannot book your own event.
- You cannot book an event that has already passed.
- You cannot book more tickets than are available.
- An event with confirmed bookings cannot be deleted.
- Total seats can never be reduced below the number of tickets already sold.
- Cancelling a booking returns the tickets to the event's available pool.

It follows a clean layered architecture: **route → controller → service → repository**, with centralized error handling and validation middleware.

---

## 🛠 Tech Stack

| Layer            | Technology                                  |
| ---------------- | ------------------------------------------- |
| Runtime          | Node.js                                     |
| Language         | TypeScript (ESM)                            |
| Web Framework    | Express 5                                   |
| Database         | PostgreSQL (`pg` Pool)                      |
| Validation       | Zod                                         |
| Authentication   | JSON Web Tokens (`jsonwebtoken`)            |
| Password Hashing | bcryptjs                                    |
| Dev Tooling      | tsx (watch mode), dotenv                    |
| Package Manager  | pnpm                                        |

---

## ✨ Features

- ✅ User registration & login with hashed passwords (bcrypt) and JWT issuance
- ✅ Role-based authorization (`attendee` / `organizer`)
- ✅ Public event listing with case-insensitive search (title & description)
- ✅ Public event detail view including organizer information
- ✅ Organizer-only create / update / delete of their own events
- ✅ Seat inventory management with automatic `available_seats` tracking
- ✅ Ticket booking with seat-availability checks and total price calculation
- ✅ Booking cancellation that restores seats
- ✅ Request validation for body, query and params via reusable middleware
- ✅ Consistent success/error response envelopes
- ✅ Automatic database schema initialization on server boot

---

## 📂 Project Structure

```
src/
├── app.ts                       # Express app setup & route mounting
├── server.ts                    # Entry point: init DB + start server
├── config/
│   ├── db.ts                    # PostgreSQL connection pool
│   ├── env.ts                   # Typed environment configuration
│   ├── init.db.ts               # Schema initialization (CREATE TABLE IF NOT EXISTS)
│   └── keep-alive.ts            # Self-ping so free hosts do not idle the instance
├── middleware/
│   ├── auth.middleware.ts       # authenticate, authorize, currentUser
│   ├── error.middleware.ts      # Global error handler
│   └── validate.middleware.ts   # Zod-based request validation
├── modules/
│   ├── auth/                    # signup / login
│   ├── event/                   # event CRUD & listing
│   └── booking/                 # booking create / list / cancel
├── types/
│   ├── auth.ts                  # UserRole, AuthUser
│   └── express.d.ts             # Express Request augmentation (req.user)
└── utils/
    ├── app.error.ts             # AppError + ValidationIssue
    └── response.ts              # sendSuccess helper
```

---

## ⚙️ Getting Started

### Prerequisites

- Node.js 22+ (Render pins `22.22.0` via `.node-version`)
- PostgreSQL 13+ (a local instance or a cloud provider such as Neon / Supabase / Railway)
- `pnpm` 10+ (or `npm` / `yarn`)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/nowhere7148-hash/event-hive-b8-a2.git
cd event-hive-b8-a2

# 2. Install dependencies
pnpm install
# or: npm install

# 3. Configure environment variables
cp .env.example .env
# then edit .env with your database URL and JWT secret

# 4. Start the development server
pnpm dev
```

The server will connect to PostgreSQL, automatically create the required tables if they do not exist, and start listening on the configured `PORT` (default `8000`, example uses `5000`).

You should see:

```
database connected
server connected 5000
```

Base URL for all endpoints: **`http://localhost:5000/api/v1`**

---

## 🔐 Environment Variables

Create a `.env` file in the project root. A ready-to-use template is provided in [`.env.example`](./.env.example).

| Variable         | Description                                    | Example                                             |
| ---------------- | ---------------------------------------------- | --------------------------------------------------- |
| `PORT`           | Port the HTTP server listens on                | `5000`                                              |
| `DATABASE_URL`   | PostgreSQL connection string                   | `postgresql://user:pass@host:5432/db`               |
| `JWT_SECRET`     | Secret key used to sign & verify JWTs          | `super-secret-key`                                  |
| `JWT_EXPIRES_IN` | JWT expiration (e.g. `7d`, `12h`, `3600`)      | `7d`                                                |

Example `.env`:

```env
PORT=5000
DATABASE_URL=postgresql://username:password@localhost:5432/event_hive
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
```

---

## 🗄 Database Schema

Tables are created automatically on startup (`src/config/init.db.ts`).

### `users`

| Column       | Type         | Notes                                          |
| ------------ | ------------ | ---------------------------------------------- |
| `id`         | UUID (PK)    | `gen_random_uuid()`                            |
| `name`       | VARCHAR(255) | not null                                       |
| `email`      | VARCHAR(255) | not null, **unique**                           |
| `password`   | VARCHAR(255) | not null (bcrypt hash)                         |
| `role`       | VARCHAR(20)  | `attendee` \| `organizer`, default `attendee`  |
| `created_at` | TIMESTAMP    | default `NOW()`                                |
| `updated_at` | TIMESTAMP    | default `NOW()`                                |

### `events`

| Column           | Type           | Notes                                            |
| ---------------- | -------------- | ------------------------------------------------ |
| `id`             | UUID (PK)      | `gen_random_uuid()`                              |
| `title`          | VARCHAR(255)   | not null                                         |
| `description`    | TEXT           | not null                                         |
| `category`       | VARCHAR(100)   | not null                                         |
| `date`           | TIMESTAMP      | not null                                         |
| `location`       | VARCHAR(255)   | not null                                         |
| `total_seats`    | INTEGER        | not null, `> 0`                                  |
| `available_seats`| INTEGER        | not null, `0 <= available_seats <= total_seats`  |
| `price`          | NUMERIC(10,2)  | not null, `>= 0`                                 |
| `organizer_id`   | UUID (FK)      | → `users(id)`                                    |
| `created_at`     | TIMESTAMP      | default `NOW()`                                  |
| `updated_at`     | TIMESTAMP      | default `NOW()`                                  |

### `bookings`

| Column           | Type          | Notes                                        |
| ---------------- | ------------- | -------------------------------------------- |
| `id`             | UUID (PK)     | `gen_random_uuid()`                          |
| `event_id`       | UUID (FK)     | → `events(id)` `ON DELETE CASCADE`           |
| `attendee_id`    | UUID (FK)     | → `users(id)`                                |
| `tickets_booked` | INTEGER       | not null, `> 0`                              |
| `total_price`    | NUMERIC(10,2) | not null, `>= 0`                             |
| `status`         | VARCHAR(20)   | `confirmed` \| `cancelled`, default `confirmed` |
| `created_at`     | TIMESTAMP     | default `NOW()`                              |
| `updated_at`     | TIMESTAMP     | default `NOW()`                              |

---

## 📐 API Conventions

- **Base URL:** `/api/v1`
- **Content-Type:** `application/json`
- **Auth header** (for protected routes):

  ```
  Authorization: Bearer <JWT_TOKEN>
  ```

- **Success response envelope:**

  ```json
  {
    "success": true,
    "message": "Human readable message",
    "data": { }
  }
  ```

- **Error response envelope:**

  ```json
  {
    "success": false,
    "message": "Human readable message",
    "errors": [{ "field": "email", "message": "Invalid email format" }]
  }
  ```

  (`errors` is only present for validation failures.)

---

## 🔌 API Endpoints

### ❤️ Health

| Method | URL       | Auth   | Description                                  |
| ------ | --------- | ------ | -------------------------------------------- |
| `GET`  | `/`       | Public | Service root — returns a simple JSON greeting. |
| `GET`  | `/health` | Public | Liveness probe — returns `{ "success": true, "message": "OK" }`. Used by Render and the built-in keep-alive ping. |

---

### 🔑 Auth

#### 1. Register a new user

| | |
| --- | --- |
| **Method** | `POST` |
| **URL** | `/api/v1/auth/signup` |
| **Auth** | Public |

**Request body**

| Field      | Type   | Required | Notes                                    |
| ---------- | ------ | -------- | ---------------------------------------- |
| `name`     | string | yes      | non-empty                                 |
| `email`    | string | yes      | valid email, stored lowercased           |
| `password` | string | yes      | min 8 characters, max 72 bytes           |
| `role`     | string | no       | `attendee` (default) \| `organizer`      |

```json
{
  "name": "Jane Organizer",
  "email": "jane@example.com",
  "password": "StrongPass123",
  "role": "organizer"
}
```

**Response — `201 Created`**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": "3f1b2c8a-...-uuid",
    "name": "Jane Organizer",
    "email": "jane@example.com",
    "role": "organizer",
    "created_at": "2026-01-01T10:00:00.000Z",
    "updated_at": "2026-01-01T10:00:00.000Z"
  }
}
```

**Possible errors:** `409` email already registered, `400` validation error.

---

#### 2. Login

| | |
| --- | --- |
| **Method** | `POST` |
| **URL** | `/api/v1/auth/login` |
| **Auth** | Public |

**Request body**

```json
{
  "email": "jane@example.com",
  "password": "StrongPass123"
}
```

**Response — `200 OK`**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "3f1b2c8a-...-uuid",
      "name": "Jane Organizer",
      "email": "jane@example.com",
      "role": "organizer"
    }
  }
}
```

**Possible errors:** `401` invalid email or password, `400` validation error.

---

### 🎪 Events

#### 3. Create event

| | |
| --- | --- |
| **Method** | `POST` |
| **URL** | `/api/v1/events` |
| **Auth** | 🔒 Bearer token — role **organizer** |

**Request body**

| Field         | Type   | Required | Notes                              |
| ------------- | ------ | -------- | ---------------------------------- |
| `title`       | string | yes      | non-empty                          |
| `description` | string | yes      | non-empty                          |
| `category`    | string | yes      | non-empty                          |
| `date`        | string | yes      | ISO 8601 datetime (e.g. `2026-06-01T18:00:00.000Z`) |
| `location`    | string | yes      | non-empty                          |
| `total_seats` | number | yes      | positive integer                   |
| `price`       | number | yes      | `>= 0`                             |

```json
{
  "title": "Tech Conference 2026",
  "description": "A full day of talks on modern web development.",
  "category": "Conference",
  "date": "2026-06-01T18:00:00.000Z",
  "location": "Dhaka Convention Center",
  "total_seats": 200,
  "price": 25.5
}
```

**Response — `201 Created`**

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": "a1b2c3d4-...-uuid",
    "title": "Tech Conference 2026",
    "description": "A full day of talks on modern web development.",
    "category": "Conference",
    "date": "2026-06-01T18:00:00.000Z",
    "location": "Dhaka Convention Center",
    "total_seats": 200,
    "available_seats": 200,
    "price": "25.50",
    "organizer_id": "3f1b2c8a-...-uuid",
    "created_at": "2026-01-01T10:00:00.000Z",
    "updated_at": "2026-01-01T10:00:00.000Z"
  }
}
```

**Possible errors:** `401` unauthorized, `403` forbidden (not an organizer), `400` validation error.

---

#### 4. Get all events (with optional search)

| | |
| --- | --- |
| **Method** | `GET` |
| **URL** | `/api/v1/events?search=tech` |
| **Auth** | Public |

**Query parameters**

| Param    | Type   | Required | Notes                                          |
| -------- | ------ | -------- | ---------------------------------------------- |
| `search` | string | no       | Case-insensitive match on `title` / `description` |

**Response — `200 OK`**

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": "a1b2c3d4-...-uuid",
      "title": "Tech Conference 2026",
      "description": "A full day of talks on modern web development.",
      "category": "Conference",
      "date": "2026-06-01T18:00:00.000Z",
      "location": "Dhaka Convention Center",
      "total_seats": 200,
      "available_seats": 198,
      "price": "25.50",
      "organizer_id": "3f1b2c8a-...-uuid",
      "created_at": "2026-01-01T10:00:00.000Z",
      "updated_at": "2026-01-01T10:00:00.000Z"
    }
  ]
}
```

---

#### 5. Get event by ID

| | |
| --- | --- |
| **Method** | `GET` |
| **URL** | `/api/v1/events/:id` |
| **Auth** | Public |

**Path parameter**

| Param | Type | Notes              |
| ----- | ---- | ------------------ |
| `id`  | uuid | valid event UUID   |

**Response — `200 OK`**

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": "a1b2c3d4-...-uuid",
    "title": "Tech Conference 2026",
    "description": "A full day of talks on modern web development.",
    "category": "Conference",
    "date": "2026-06-01T18:00:00.000Z",
    "location": "Dhaka Convention Center",
    "total_seats": 200,
    "available_seats": 198,
    "price": "25.50",
    "organizer_id": "3f1b2c8a-...-uuid",
    "organizer": {
      "id": "3f1b2c8a-...-uuid",
      "name": "Jane Organizer",
      "email": "jane@example.com"
    },
    "created_at": "2026-01-01T10:00:00.000Z",
    "updated_at": "2026-01-01T10:00:00.000Z"
  }
}
```

**Possible errors:** `400` invalid id, `404` event not found.

---

#### 6. Update event

| | |
| --- | --- |
| **Method** | `PATCH` |
| **URL** | `/api/v1/events/:id` |
| **Auth** | 🔒 Bearer token — role **organizer**, must be the event owner |

**Request body** — send **at least one** of the following fields:

| Field         | Type   | Notes                              |
| ------------- | ------ | ---------------------------------- |
| `title`       | string | non-empty                          |
| `description` | string | non-empty                          |
| `category`    | string | non-empty                          |
| `date`        | string | ISO 8601 datetime                  |
| `location`    | string | non-empty                          |
| `total_seats` | number | positive integer; internally recalculates `available_seats` |
| `price`       | number | `>= 0`                             |

```json
{
  "price": 30,
  "location": "Online"
}
```

**Response — `200 OK`** — returns the updated event object.

**Possible errors:** `400` validation error / total seats below sold count, `401` unauthorized, `403` not the owner, `404` event not found.

---

#### 7. Delete event

| | |
| --- | --- |
| **Method** | `DELETE` |
| **URL** | `/api/v1/events/:id` |
| **Auth** | 🔒 Bearer token — role **organizer**, must be the event owner |

**Response — `200 OK`**

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

**Possible errors:** `400` event has confirmed bookings, `401` unauthorized, `403` not the owner, `404` event not found.

---

### 🎫 Bookings

#### 8. Book tickets

| | |
| --- | --- |
| **Method** | `POST` |
| **URL** | `/api/v1/bookings` |
| **Auth** | 🔒 Bearer token (any role) |

**Request body**

| Field            | Type   | Required | Notes                 |
| ---------------- | ------ | -------- | --------------------- |
| `event_id`       | uuid   | yes      | valid event UUID      |
| `tickets_booked` | number | yes      | positive integer      |

```json
{
  "event_id": "a1b2c3d4-...-uuid",
  "tickets_booked": 2
}
```

**Response — `201 Created`**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": "b9c8d7e6-...-uuid",
    "event_id": "a1b2c3d4-...-uuid",
    "attendee_id": "7c6d5e4f-...-uuid",
    "tickets_booked": 2,
    "total_price": "51.00",
    "status": "confirmed",
    "created_at": "2026-01-02T09:00:00.000Z",
    "updated_at": "2026-01-02T09:00:00.000Z"
  }
}
```

**Possible errors:** `400` event passed / insufficient seats / validation error, `401` unauthorized, `403` organizers cannot book their own events, `404` event not found.

---

#### 9. Get my bookings

| | |
| --- | --- |
| **Method** | `GET` |
| **URL** | `/api/v1/bookings` |
| **Auth** | 🔒 Bearer token |

Returns all bookings made by the authenticated user, newest first.

**Response — `200 OK`**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": "b9c8d7e6-...-uuid",
      "event": {
        "id": "a1b2c3d4-...-uuid",
        "title": "Tech Conference 2026",
        "date": "2026-06-01T18:00:00.000Z",
        "location": "Dhaka Convention Center"
      },
      "tickets_booked": 2,
      "total_price": "51.00",
      "status": "confirmed",
      "created_at": "2026-01-02T09:00:00.000Z"
    }
  ]
}
```

---

#### 10. Cancel a booking

| | |
| --- | --- |
| **Method** | `PATCH` |
| **URL** | `/api/v1/bookings/:id/cancel` |
| **Auth** | 🔒 Bearer token — booking owner |

Cancelling restores the booked tickets to the event's `available_seats`.

**Response — `200 OK`**

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": "b9c8d7e6-...-uuid",
    "event_id": "a1b2c3d4-...-uuid",
    "attendee_id": "7c6d5e4f-...-uuid",
    "tickets_booked": 2,
    "total_price": "51.00",
    "status": "cancelled",
    "created_at": "2026-01-02T09:00:00.000Z",
    "updated_at": "2026-01-02T10:30:00.000Z"
  }
}
```

**Possible errors:** `400` event already passed / invalid id, `401` unauthorized, `403` booking belongs to another user, `404` booking not found, `409` booking already cancelled.

---

## 🧯 Error Handling

All errors flow through a single global middleware and share a consistent shape:

| Scenario                 | Status | `message` example                                   |
| ------------------------ | ------ | --------------------------------------------------- |
| Validation failure       | `400`  | `Validation Error` (+ `errors[]`)                   |
| Invalid credentials      | `401`  | `Invalid email or password`                         |
| Missing/invalid token    | `401`  | `Unauthorized`                                      |
| Forbidden (role / owner) | `403`  | `Forbidden` / `Not the owner`                       |
| Duplicate email          | `409`  | `Email already registered`                          |
| Already cancelled        | `409`  | `Booking is already cancelled`                      |
| Resource not found       | `404`  | `Event not found` / `Booking not found`             |
| Business rule violation  | `400`  | `Insufficient available seats for this event`       |
| Unexpected server error  | `500`  | `Internal Server Error`                             |

**Validation error example — `400`**

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    { "field": "email", "message": "Invalid email format" },
    { "field": "password", "message": "Password is required" }
  ]
}
```

---

## 📜 Available Scripts

| Command         | Description                                              |
| --------------- | -------------------------------------------------------- |
| `pnpm dev`      | Start the server in watch mode using `tsx`               |
| `pnpm build`    | Compile TypeScript to JavaScript in `dist/`              |
| `pnpm typecheck`| Type-check without emitting files                        |
| `pnpm start`    | Run the compiled production server (`dist/server.js`)    |

---

## ☁️ Deploying to Render

The repository includes a [`render.yaml`](./render.yaml) blueprint, so it can be deployed as a **Node Web Service**.

### Option A — Blueprint (recommended)

1. Push the repository to GitHub.
2. In Render, click **New → Blueprint** and select the repository.
3. Render reads `render.yaml` and configures:
   - **Build command:** `pnpm install --frozen-lockfile && pnpm build`
   - **Start command:** `pnpm start`
4. Set the required environment variables in the dashboard:
   - `DATABASE_URL` — PostgreSQL connection string (Neon, Supabase, Render Postgres, etc.)
   - `JWT_SECRET` — a long random string
   - `JWT_EXPIRES_IN` — e.g. `7d` (already defaulted in the blueprint)
5. Click **Apply** / **Create Web Service**.

### Option B — Manual Web Service

| Setting            | Value                                                          |
| ------------------ | -------------------------------------------------------------- |
| Environment        | Node                                                           |
| Root Directory     | *(leave blank — the repository root)*                          |
| Build command      | `pnpm install --frozen-lockfile && pnpm build`                 |
| Start command      | `pnpm start`                                                   |
| Health check path  | `/`                                                            |

> **Do not set Root Directory to `src/`.** All project config lives at the repository root, and Render neither detects the lockfile nor auto-deploys changes outside the Root Directory.
>
> **Important:** the service must bind to `0.0.0.0` and use the `PORT` Render provides. The app already reads `PORT` from the environment and binds to all interfaces.
>
> Use a hosted PostgreSQL database. The schema is created automatically on boot, so no manual migration step is required. If your provider requires SSL, include it in the connection string (for example `?sslmode=require`).

### Keep the deployed service awake

Render free web services spin down after about 15 minutes without traffic. The app includes a built-in keep-alive: once the server is running, it requests its own `/health` endpoint every 5 minutes.

- On Render no setup is needed — the app uses the `RENDER_EXTERNAL_URL` variable that Render injects automatically.
- On other hosts, set `KEEP_ALIVE_URL` to the public base URL (for example `https://event-hive-b8-a2.onrender.com`, without `/health`).
- Locally the ping stays off unless `KEEP_ALIVE_URL` is set.
- `KEEP_ALIVE_INTERVAL_MS` overrides the interval (default `300000`).

> A stopped process cannot wake itself. This keeps an idle instance from spinning down, but it does not revive one that has already slept — deploys and platform restarts still cause a cold start.

---

## 📝 License

This project is provided as-is for educational/assignment purposes.

---

<p align="center">Built with ❤️ for <strong>Event Hive</strong></p>
