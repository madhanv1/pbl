# Academic Environmental Compliance Monitor

A MERN stack web application for college campuses to monitor environmental compliance: lab waste, electricity, and water usage.

## Features

- **Role-based access**: Admin, Lab Staff, Electricity Staff, Water Staff
- **College-authorized login only**: Only users created by Admin can log in
- **Lab Staff**: Enter and view lab waste data
- **Electricity Staff**: Enter and view electricity readings (monthly/bi-monthly)
- **Water Staff**: Enter and view water usage data
- **Admin**: View all data, manage rules, view violations, receive email alerts
- **Automatic violation detection**: Backend compares data against configurable thresholds
- **Email notifications**: Admin receives alerts when thresholds are exceeded
- **Data correction flow**: Staff can correct violating data; system revalidates and updates status to Compliant

## Tech Stack

- **MongoDB** – Centralized database
- **Express.js** – Backend API
- **React** – Frontend
- **Node.js** – Runtime

## Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

## Setup

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env: set MONGODB_URI, JWT_SECRET, and optional SMTP/ADMIN_EMAIL for email alerts
```

### 2. Create initial Admin

```bash
cd backend
# Set ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME, ADMIN_DEPT in .env, or use defaults
node scripts/seedAdmin.js
```

### 3. (Optional) Seed sample rules

```bash
node scripts/seedRules.js
```

### 4. Start backend

```bash
npm run dev
# Server runs on http://localhost:5000
```

### 5. Frontend

```bash
cd frontend
npm install
npm run dev
# App runs on http://localhost:3000, proxying /api to backend
```

## Environment Variables (backend/.env)

| Variable      | Description                    |
|---------------|--------------------------------|
| PORT          | Server port (default 5000)     |
| MONGODB_URI   | MongoDB connection string      |
| JWT_SECRET    | Secret for JWT signing         |
| JWT_EXPIRE    | Token expiry (e.g. 7d)         |
| SMTP_HOST     | SMTP server for email          |
| SMTP_PORT     | SMTP port (587)                |
| SMTP_USER     | SMTP username                  |
| SMTP_PASS     | SMTP password / app password   |
| ADMIN_EMAIL   | Email for violation alerts     |

## Usage

1. **Admin**: Log in, create users (Lab/Electricity/Water Staff), configure rules (thresholds, periods), view violations and all data.
2. **Staff**: Log in, enter data in the respective forms. If a threshold is exceeded, an alert appears; correct the data via the "Correct" button.
3. Only users created by Admin can log in; external emails are denied.

## API Overview

- `POST /api/auth/login` – Login
- `GET /api/auth/me` – Current user
- `GET/POST /api/users` – Admin: list/create users
- `GET/POST /api/lab-waste` – Lab waste data
- `PUT /api/lab-waste/:id/correct` – Correct lab waste
- `GET/POST /api/electricity` – Electricity data
- `PUT /api/electricity/:id/correct` – Correct electricity
- `GET/POST /api/water` – Water data
- `PUT /api/water/:id/correct` – Correct water
- `GET/POST/PUT/DELETE /api/rules` – Admin: manage rules
- `GET /api/violations` – List violations
- `PUT /api/violations/:id/acknowledge` – Admin: acknowledge
- `GET /api/dashboard/admin/stats` – Admin stats for charts
- `GET /api/dashboard/alerts` – Alert count
