# Jobnity — MERN Job Search Platform

Track applications · Build resumes · Learn from the community

---

## Prerequisites

- **Node.js** v18+  →  https://nodejs.org
- **MongoDB** (local)  →  https://www.mongodb.com/try/download/community
- npm (comes with Node)

---

## Quick Start

```bash
# 1. Install all dependencies (run once)
cd jobnity
npm run install:all

# 2. Start both servers
npm run dev
```

- Frontend → http://localhost:3000
- Backend  → http://localhost:5000

> Make sure MongoDB is running locally on port 27017 before starting.

---

## Seed Demo Data (optional)

```bash
npm run seed
```

Creates two ready-to-use accounts:

| Email | Password | Plan |
|---|---|---|
| demo@jobnity.com | demo1234 | Free |
| premium@jobnity.com | demo1234 | Premium |

---

## Environment

`backend/.env` is pre-configured for local development:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/jobnity
JWT_SECRET=jobnity_dev_secret_2024
JWT_EXPIRE=7d
NODE_ENV=development
```

Change `JWT_SECRET` to any long random string before sharing.

---

## Features

| Feature | Free | Premium |
|---|---|---|
| Job applications | Up to 10 | Unlimited |
| Resume PDF downloads | 3 | Unlimited |
| Browse community posts | ✅ | ✅ |
| Post interview experiences | ❌ | ✅ |
| Like / comment / bookmark | ✅ | ✅ |

Activate Premium from the **Upgrade** page inside the app (demo mode, no payment needed).

---

## Project Structure

```
jobnity/
├── backend/
│   ├── config/db.js
│   ├── controllers/    authController, jobController, resumeController, postController, paymentController
│   ├── middleware/     auth.js
│   ├── models/         User, Job, Resume, Post
│   ├── routes/         auth, jobs, resume, posts, payment
│   ├── seeder.js
│   ├── server.js
│   └── .env
└── frontend/
    └── src/
        ├── components/ DashboardLayout, common/*
        ├── context/    AuthContext
        ├── hooks/      useDebounce, useJobs, useResume
        ├── pages/      Landing, Login, Register, Dashboard, Jobs, Resume, Community, Pricing, Profile
        └── utils/      api.js
```
