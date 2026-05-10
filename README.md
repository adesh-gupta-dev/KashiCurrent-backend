# KashiCurrent Backend

Production-ready backend for KashiCurrent, an electrician appointment booking platform with homeowner, electrician, and admin workflows.

## Stack

- Node.js
- Express.js
- PostgreSQL
- Prisma ORM
- JWT authentication
- bcrypt password hashing
- Nodemailer email delivery
- express-validator request validation
- Helmet, CORS, cookie-parser, express-rate-limit

## Features

- Homeowner and electrician registration
- Optional email verification with Nodemailer
- Login with JWT and secure HTTP-only cookie support
- Forgot password OTP flow over email
- Role-based authorization for homeowner, electrician, and admin
- Electrician availability scheduling
- Appointment booking, rescheduling, cancellation, and status updates
- Ratings and reviews tied to completed appointments
- In-app notifications with email notification fallback
- Complaint management and admin analytics
- Seed data and sample Postman collection

## Folder Structure

```text
backend/
├── prisma/
│   ├── schema.prisma
│   ├── schema.sql
│   └── seed.js
├── server/
│   ├── app.js
│   ├── index.js
│   ├── config/
│   ├── constants/
│   ├── controllers/
│   ├── database/
│   ├── emails/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── validators/
│   └── docs/
├── .env.example
├── package.json
└── README.md
```

## Environment Variables

Copy `.env.example` to `.env` and update the values.

```env
NODE_ENV=development
PORT=5000
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/kashicurrent?schema=public"
JWT_SECRET=change_me_to_a_long_secure_random_string
JWT_EXPIRES_IN=7d
EMAIL_VERIFICATION_SECRET=change_me_to_a_different_long_secure_string
EMAIL_VERIFICATION_EXPIRES_IN=1d
OTP_EXPIRES_MINUTES=10
CLIENT_URL=http://localhost:3000
API_BASE_URL=http://localhost:5000
CORS_ORIGIN=http://localhost:3000
COOKIE_SECURE=false
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your_email@example.com
SMTP_PASS=your_email_app_password
SMTP_FROM_EMAIL=no-reply@kashicurrent.com
SMTP_FROM_NAME=KashiCurrent
```

If SMTP credentials are omitted, emails fall back to Nodemailer's JSON transport for local development logs. For Gmail, use an app password and keep `SMTP_PORT=465` with `SMTP_SECURE=true`.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Configure PostgreSQL and update `.env`.

3. Generate Prisma client, push schema, and seed the database:

```bash
npm run db:setup
```

4. Start the server:

```bash
npm run dev
```

5. Run automated tests:

```bash
npm test
```

Health check:

```http
GET /health
```

## Deploying To Vercel

This backend can run as a Vercel Serverless Function (see `backend/api/index.js` and `backend/vercel.json`).

1. In the Vercel project settings, set the Root Directory to `backend/`.
2. Add these Vercel environment variables (Production + Preview):
   - `DATABASE_URL` (use your Vercel Postgres `*_PRISMA_DATABASE_URL` value)
   - `JWT_SECRET`
   - `EMAIL_VERIFICATION_SECRET`
   - Recommended: `CLIENT_URL`, `CORS_ORIGIN`, `COOKIE_SECURE=true`

During Vercel builds we run `prisma db push` automatically via the `vercel-build` script, so tables exist in a fresh database.

## Seed Accounts

All seeded accounts use:

```text
Password@123
```

- Admin: `admin@kashicurrent.com`
- Homeowner: `ananya@example.com`
- Electrician: `ravi@example.com`
- Electrician: `saurabh@example.com`

## Authentication Flow

1. Register as homeowner or electrician.
2. Login to receive a JWT token and HTTP-only `token` cookie.
3. Use `Authorization: Bearer <token>` for protected APIs if needed.
4. Email verification is still available through the emailed verification link, but homeowner and electrician login is not blocked by it.
5. For password recovery, call forgot-password, read the OTP from email, then call reset-password.

## API Overview

Base URL: `http://localhost:5000/api`

### Auth

- `POST /auth/homeowners/register`
- `POST /auth/electricians/register`
- `POST /auth/login`
- `GET /auth/verify-email?token=...`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`
- `POST /auth/logout`
- `GET /auth/me`

### Homeowner

- `GET /users/profile`
- `PUT /users/profile`
- `GET /users/electricians/search?latitude=25.28&longitude=82.99&radiusKm=20&skill=Wiring`
- `POST /users/complaints`

### Electrician

- `GET /electricians/profile`
- `PUT /electricians/profile`
- `GET /electricians/reviews`
- `POST /electricians/complaints`

### Appointments

- `POST /appointments`
- `GET /appointments/my`
- `GET /appointments/:id`
- `PATCH /appointments/:id/reschedule`
- `PATCH /appointments/:id/status`
- `PATCH /appointments/:id/cancel`

### Availability

- `GET /availability/electrician/:electricianId`
- `GET /availability/my-slots`
- `POST /availability`
- `PUT /availability/:id`
- `DELETE /availability/:id`

### Reviews

- `GET /reviews/electrician/:electricianId`
- `POST /reviews`

### Notifications

- `GET /notifications`
- `PATCH /notifications/:id/read`

### Admin

- `GET /admin/users`
- `PATCH /admin/users/:id/block`
- `GET /admin/electricians`
- `PATCH /admin/electricians/:id/block`
- `PATCH /admin/electricians/:id/verify`
- `GET /admin/appointments`
- `GET /admin/complaints`
- `PATCH /admin/complaints/:id/status`
- `GET /admin/analytics`

## Sample Request Payloads

### Homeowner Registration

```json
{
  "fullName": "Priya Mishra",
  "email": "priya@example.com",
  "phoneNumber": "+919811223344",
  "password": "Password@123",
  "address": "Assi Ghat, Varanasi",
  "latitude": 25.2861,
  "longitude": 83.0032
}
```

### Electrician Registration

```json
{
  "fullName": "Mohit Yadav",
  "email": "mohit@example.com",
  "phoneNumber": "+919855667788",
  "password": "Password@123",
  "experienceYears": 6,
  "serviceArea": "Varanasi East",
  "latitude": 25.3142,
  "longitude": 82.9869,
  "skills": ["Wiring", "Switchboard Repair"],
  "profileImage": "https://example.com/mohit.jpg",
  "bio": "Handles home electrical repairs and installations."
}
```

### Appointment Booking

```json
{
  "electricianId": "electrician-uuid",
  "appointmentDate": "2026-05-25",
  "appointmentTime": "11:00",
  "serviceType": "Wiring Repair",
  "issueDescription": "Frequent sparking near the switchboard.",
  "appointmentAddress": "Bhelupur, Varanasi"
}
```

### Availability Schedule

```json
{
  "daysOfWeek": ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"],
  "startTime": "09:00",
  "endTime": "18:00",
  "timezone": "Asia/Kolkata"
}
```

### Review Submission

```json
{
  "appointmentId": "appointment-uuid",
  "rating": 5,
  "comment": "Very professional and on time."
}
```

## Database Schema

- Prisma schema: [schema.prisma](/c:/Users/ADESH/Desktop/Documents/projects/kashicurrent/backend/prisma/schema.prisma)
- SQL schema: [schema.sql](/c:/Users/ADESH/Desktop/Documents/projects/kashicurrent/backend/prisma/schema.sql)

The schema includes the required core tables:

- `users`
- `electricians`
- `appointments`
- `reviews`
- `notifications`
- `availability_slots`
- `password_reset_otps`
- `admin`
- `complaints`

Two optional electrician coordinate columns were added to support true nearby-electrician search:

- `electricians.latitude`
- `electricians.longitude`

## Validation and Security

- Strong password validation with `express-validator`
- Email, phone, UUID, date, and time validation
- JWT authentication middleware
- Role-based authorization middleware
- Helmet security headers
- API and auth rate limiting
- Centralized error handling
- Password hashing with bcrypt
- Environment-driven secrets and SMTP configuration

## Postman Collection

Import:

- [KashiCurrent.postman_collection.json](/c:/Users/ADESH/Desktop/Documents/projects/kashicurrent/backend/server/docs/KashiCurrent.postman_collection.json)
- [prompt.json](/c:/Users/ADESH/Desktop/Documents/projects/kashicurrent/backend/prompt.json)

Set the collection variables:

- `baseUrl`
- `homeownerToken`
- `electricianToken`
- `adminToken`
- `electricianId`
- `appointmentId`

## Notes

- Prisma client and migrations target PostgreSQL.
- Appointment notifications create in-app entries and attempt email delivery without failing the core transaction if the email send fails.
- Admin analytics return high-level counts and top-rated electricians.
- The project is ready to connect to a React frontend using bearer tokens or the HTTP-only auth cookie.
