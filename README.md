# Alumni Networking Platform

A full-featured, role-based alumni engagement platform that connects **students**, **alumni**, and **institution admins** in one place — mentorship, project collaboration, funding, events, and real-time communication, all built on a modern web stack.

---

## Why This Platform

Institutions lose touch with their alumni network shortly after graduation, and students miss out on the mentorship, funding, and real-world opportunities that alumni are often happy to provide. This platform closes that gap with a single system where:

- **Students** find mentors, apply to alumni-led projects, request funding, and get AI-assisted career guidance.
- **Alumni** give back through mentorship, freelance/project opportunities, financial contributions, and skill-sharing pods — and are recognized for it with a credits & badges system.
- **Admins** get full visibility and control: user management, event scheduling, platform analytics, and moderation tools — all from one dashboard.

---

## Key Features

### For Admins
- **User Management** — view, edit, block/unblock, bulk-import, and delete users across all roles
- **Event Management** — create and manage events with automated email reminders
- **Platform Analytics** — interactive charts on placements, engagement, and monthly activity trends
- **Funding Oversight** — approve/reject student funding requests and track alumni contributions
- **Freelancing Oversight** — monitor and moderate freelance listings between alumni and students
- **Testimonials Moderation** — approve testimonials before they go public
- **Live Chat** — direct communication with any user on the platform

### For Alumni
- **Profile & Portfolio** — skills, work history, social/professional links
- **Post Projects** — list projects for students to apply to, and track applications
- **Freelancing** — offer paid services/gigs to the student community
- **Funding & Contributions** — fund student requests directly (Stripe-powered checkout)
- **Skill Exchange Pods** — join or create small collaborative groups around shared skills
- **Mentorship** — accept mentees, set mentee limits, and manage requests
- **Credits, Levels & Badges** — a gamified recognition system for engagement
- **Real-Time Chat** — 1:1 and group messaging with students
- **Experience Sharing** — publish career stories/advice for the student community
- **Testimonials** — give and receive endorsements

### For Students
- **Alumni Discovery** — search and connect with alumni by domain, batch, or company
- **AI MentorBot** — instant answers to common career questions, with escalation to a real alumni mentor when needed
- **Project Applications** — apply to alumni-posted projects and track progress
- **Funding Requests** — request financial support, funded directly by contributing alumni
- **Scholarships** — apply for and track scholarship status
- **Skill Exchange Pods** — join collaborative peer groups
- **Events** — register for networking and career events
- **Real-Time Chat** — message alumni directly
- **Testimonials** — build a portfolio of endorsements from mentors and collaborators

### Platform-Wide
- **Role-based authentication** (JWT) with protected routes per role
- **Real-time messaging** via Socket.IO (chat, typing indicators, live notifications)
- **Secure payments** via Stripe (funding contributions & checkout)
- **Responsive, modern UI** built with Material-UI

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Material-UI (MUI), React Router, Axios, Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose ODM) |
| Real-Time | Socket.IO |
| Auth | JWT + bcrypt |
| Payments | Stripe |
| Email | Nodemailer |

---

## Architecture

```
alumni-networking-platform/
├── frontend/              React (Vite) single-page app
│   └── src/
│       ├── components/
│       │   ├── admin/     Admin-only screens
│       │   ├── alumni/    Alumni-only screens
│       │   ├── student/   Student-only screens
│       │   ├── auth/      Login / Signup
│       │   └── shared/    Chat, layout, and shared UI
│       ├── contexts/      Auth state
│       └── services/      API client (Axios)
│
└── backend/                Express REST API + Socket.IO server
    └── server.js            Routes, MongoDB models, real-time chat
```

In production, the backend serves the built frontend directly, so the whole app runs as a single deployable service — no separate frontend hosting required.

---

## Live Demo

| | |
|---|---|
| **URL** | _add your deployed Render URL here_ |
| **Admin login** | `admin@test.com` / `admin123` |
| **Alumni login** | `alumni@test.com` / `alumni123` |
| **Student login** | `student@test.com` / `student123` |

The login page has one-click demo account buttons — no need to type credentials manually.

---

## Getting Started (Local Development)

**Prerequisites:** Node.js 18+, a MongoDB connection string (Atlas or local), Git.

```bash
# 1. Install all dependencies
npm run install:all

# 2. Configure environment
# Create backend/.env with:
#   MONGODB_URI=<your MongoDB connection string>
#   JWT_SECRET=<any secret string>
#   FRONTEND_URL=http://localhost:5173

# 3. Run both frontend and backend together
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5002
- Health check: http://localhost:5002/api/health

The backend automatically seeds demo admin/alumni/student accounts on first connection. To add richer demo data (testimonials, scholarships, freelancer listings, funding requests, experiences), run:

```bash
cd backend
node seed-extra-data.js
```

---

## Deployment

This project is designed to deploy as a single web service (see `backend/server.js`, which serves the built frontend). It is currently configured for deployment on **Render**:

- **Build command:** `cd frontend && npm install && npm run build && cd ../backend && npm install`
- **Start command:** `cd backend && npm start`
- **Required environment variables:** `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL`, plus `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` if payments are enabled.

---

## Security Notes

- Passwords are hashed with bcrypt before storage.
- All protected routes require a valid JWT, validated server-side per request.
- Role-based access is enforced both on the frontend (route guards) and backend (per-endpoint checks).

---

## License

MIT
