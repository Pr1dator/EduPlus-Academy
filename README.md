<div align="center">

<img src="https://img.shields.io/badge/EduPlus-LMS%20Platform-6366f1?style=for-the-badge&logo=graduation-cap&logoColor=white" alt="EduPlus" height="40"/>

# EduPlus — Intelligent Learning Management System

<p>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=node.js&logoColor=white" />
  <img src="https://img.shields.io/badge/PostgreSQL-Prisma-4169E1?style=flat-square&logo=postgresql&logoColor=white" />
  <img src="https://img.shields.io/badge/Groq-AI-F55036?style=flat-square&logo=meta&logoColor=white" />
  <img src="https://img.shields.io/badge/Stripe-Payments-635BFF?style=flat-square&logo=stripe&logoColor=white" />
  <img src="https://img.shields.io/badge/Socket.IO-Real--time-010101?style=flat-square&logo=socket.io&logoColor=white" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwind-css&logoColor=white" />
</p>

<p>
  <strong>A full-featured EdTech platform combining AI-powered tutoring, live video classes, gamification, and flexible payments — built for students, trainers, and administrators.</strong>
</p>

<a href="#-features">Features</a> •
<a href="#-tech-stack">Stack</a> •
<a href="#-getting-started">Setup</a> •
<a href="#-project-structure">Structure</a> •
<a href="#-api-overview">API</a> •
<a href="#-screenshots">Screenshots</a>

---

</div>

## ✨ Features

<table>
<tr>
<td width="50%">

### 🎓 For Students
- Browse & enroll in courses (video, PDF, audio, text)
- AI-powered chatbot tutor with course context
- Language placement tests (A1 – C2)
- Live video classes via Jitsi
- Quiz attempts with instant scoring
- Gamification: XP, streaks, achievements, leaderboard
- Real-time chat with classmates & trainers
- Subscription management (Stripe / bank transfer)

</td>
<td width="50%">

### 🏫 For Trainers
- Create & manage courses (modules + lessons)
- AI quiz generation from PDF uploads
- Monitor student progress & performance
- Schedule and host live video sessions
- Manage student groups by level and pack
- Broadcast notifications to students

</td>
</tr>
<tr>
<td>

### 🔧 For Admins
- Full user management (STUDENT / TRAINER / ADMIN)
- Manual payment verification (RIB bank transfers)
- Business analytics dashboard
- Class and subscription tracking
- System-wide notification broadcast
- Course and test oversight

</td>
<td>

### ⚡ Platform-wide
- Role-based access control (JWT)
- Real-time notifications via Socket.IO
- Cloudinary CDN for images & videos
- Email verification with Nodemailer
- Dark / Light theme toggle
- Fully responsive UI (mobile-first)

</td>
</tr>
</table>

---

## 🛠 Tech Stack

### Frontend

| Technology | Version | Purpose |
|---|---|---|
| React | 19.2 | UI framework |
| TypeScript | 5 | Type safety |
| Vite | 7.2 | Build tool |
| Tailwind CSS | 4.1 | Utility-first styling |
| Framer Motion | 12 | Animations |
| React Router | 7.13 | Client-side routing |
| Socket.IO Client | 4.8 | Real-time events |
| Chart.js + react-chartjs-2 | 4.5 | Analytics charts |
| @jitsi/react-sdk | 1.4 | Live video conferencing |
| @dnd-kit | — | Drag & drop lesson reordering |
| Axios | 1.13 | HTTP client |
| Lucide React | 0.56 | Icon library |

### Backend

| Technology | Version | Purpose |
|---|---|---|
| Node.js + Express | — | REST API server |
| TypeScript | 5 | Type safety |
| Prisma ORM | 7.3 | Database access layer |
| PostgreSQL | — | Primary relational database |
| Socket.IO | 4.8 | WebSocket real-time layer |
| Groq SDK | 1.1 | LLaMA 3.3 70B AI inference |
| Stripe | API 2025-01 | Subscription payments |
| Cloudinary | 2.10 | Media upload & CDN |
| Nodemailer | 8 | Transactional email |
| Multer | 2.0 | File upload handling |
| pdf-parse | 2.4 | PDF text extraction for AI |
| bcrypt + JWT | — | Auth & password hashing |
| Helmet + CORS | — | Security hardening |

---

## 🗄️ Database Schema

The database has **24 core models** organized across domains:

```
User Management     → User, TrainerSpecialization
Academic Structure  → Level, Group, Course, Module, Lesson
Progress & Tests    → Enrollment, LessonProgress, Quiz, QuizAttempt,
                      PlacementTest, LanguageTestResult
Subscriptions       → Pack, UserSubscription
Communication       → Conversation, Message, Notification
AI & Gamification   → AiChatMessage, UserGamification, Achievement, UserAchievement
Live Sessions       → LiveSession
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js ≥ 18
- PostgreSQL ≥ 14
- A [Groq](https://console.groq.com) account (free tier works)
- A [Cloudinary](https://cloudinary.com) account (free tier works)
- A [Stripe](https://stripe.com) test account

### 1 — Clone the repository

```bash
git clone https://github.com/your-username/eduplus.git
cd eduplus
```

### 2 — Configure the backend

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your credentials:

```env
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
FRONTEND_URL=http://localhost:5173

# Database
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/eduplus?schema=public

# Auth
JWT_SECRET=your_32_byte_hex_secret

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_test_...

# Groq AI
GROQ_API_KEY=gsk_...

# Email
GMAIL_USER=your@gmail.com
GMAIL_APP_PASSWORD=your_app_password

# Cloudinary
CLOUDINARY_URL=cloudinary://api_key:api_secret@cloud_name
```

Install dependencies and run migrations:

```bash
npm install
npx prisma migrate dev --name init
npx prisma db seed        # optional: seeds demo data
npm run dev
```

### 3 — Configure the frontend

```bash
cd ../PFE
cp .env.example .env
```

```env
VITE_API_URL=http://localhost:5000/api
```

```bash
npm install
npm run dev
```

The app will be available at **http://localhost:5173**

---

## 📁 Project Structure

```
EduPlus/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma        # Database schema (24 models)
│   ├── src/
│   │   ├── index.ts             # Server entry point
│   │   ├── app.ts               # Express + middleware setup
│   │   ├── socket.ts            # Socket.IO real-time logic
│   │   ├── middleware/
│   │   │   └── auth.middleware.ts
│   │   ├── controllers/         # Business logic per feature
│   │   │   ├── auth.controller.ts
│   │   │   ├── course.controller.ts
│   │   │   ├── quiz.controller.ts
│   │   │   ├── payment.controller.ts
│   │   │   ├── aiChat.controller.ts
│   │   │   ├── live.controller.ts
│   │   │   ├── gamification.controller.ts
│   │   │   └── admin.controller.ts
│   │   ├── routes/              # API endpoint definitions
│   │   └── lib/
│   │       ├── aiService.ts     # Groq LLM integration
│   │       ├── cloudinary.ts    # Media management
│   │       ├── emailService.ts  # Transactional email
│   │       ├── gamificationService.ts
│   │       └── paymentUtils.ts
│   └── uploads/                 # Local PDF storage
│
└── PFE/                         # React frontend
    ├── src/
    │   ├── App.tsx              # Router & auth guards
    │   ├── context/             # React context providers
    │   │   ├── AuthContext.tsx
    │   │   ├── SocketContext.tsx
    │   │   ├── LiveSessionContext.tsx
    │   │   └── ThemeContext.tsx
    │   ├── pages/
    │   │   ├── student/         # Student dashboard & views
    │   │   ├── trainer/         # Trainer dashboard & tools
    │   │   ├── admin/           # Admin panel
    │   │   ├── auth/            # Login, signup, verify
    │   │   └── shared/          # Placement test, profile
    │   ├── components/
    │   │   ├── layout/          # Navbar, Footer
    │   │   ├── auth/            # Auth modal
    │   │   ├── dashboard/       # Chatbot, gamification, leaderboard
    │   │   ├── home/            # Landing page sections
    │   │   └── live/            # Jitsi video room
    │   ├── services/            # Axios API call modules
    │   └── lib/
    │       ├── api.ts           # Axios instance + token interceptor
    │       └── utils.ts
    └── public/
```

---

## 🔌 API Overview

All routes are prefixed with `/api`.

| Resource | Method | Endpoint | Auth |
|---|---|---|---|
| Auth | `POST` | `/auth/register` | Public |
| Auth | `POST` | `/auth/login` | Public |
| Auth | `POST` | `/auth/verify-email` | Public |
| Courses | `GET` | `/courses` | Student |
| Courses | `POST` | `/courses` | Trainer |
| Lessons | `PATCH` | `/courses/:id/progress` | Student |
| Quizzes | `POST` | `/quizzes/generate` | Trainer |
| Quizzes | `POST` | `/quizzes/:id/attempt` | Student |
| Payments | `POST` | `/payments/stripe/create-session` | Student |
| Payments | `POST` | `/payments/rib/verify` | Admin |
| AI Chat | `POST` | `/ai-chat/message` | Student |
| Live | `POST` | `/live/sessions` | Trainer |
| Live | `PATCH` | `/live/:id/start` | Trainer |
| Gamification | `GET` | `/gamification/leaderboard` | Student |
| Admin | `GET` | `/admin/users` | Admin |
| Notifications | `POST` | `/notifications/broadcast` | Admin/Trainer |

---

## 🔄 Key Flows

### Payment → Enrollment

```
Student selects pack
  → Choose Stripe (instant) or RIB (manual)
  → Stripe: checkout → webhook → subscription ACTIVE → auto-assign group
  → RIB:    upload proof → admin verifies → approve → subscription ACTIVE
```

### AI Quiz Generation

```
Trainer uploads PDF
  → pdf-parse extracts text
  → Groq (LLaMA 3.3 70B) generates MCQ questions
  → Questions saved to database
  → Students can attempt quiz
```

### AI Tutoring Chat

```
Student opens chatbot
  → Course context injected (modules, lessons, progress)
  → Message sent via SSE stream
  → Groq streams response token-by-token
  → Chat history persisted in AiChatMessage table
```

### Gamification

```
Student completes lesson / quiz
  → XP awarded based on action type
  → Streak recalculated (daily activity check)
  → Achievement thresholds evaluated
  → Leaderboard updated in real time
```

---

## 🌐 Environment Variables Reference

### Backend

| Variable | Description |
|---|---|
| `PORT` | Server port (default: 5000) |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret for signing JWT tokens |
| `STRIPE_SECRET_KEY` | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `GROQ_API_KEY` | Groq AI API key |
| `CLOUDINARY_URL` | Cloudinary connection URL |
| `GMAIL_USER` | Gmail address for sending emails |
| `GMAIL_APP_PASSWORD` | Gmail app-specific password |
| `FRONTEND_URL` | Frontend origin for CORS & redirects |

### Frontend

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API base URL |

---

## 🧑‍💻 Author

Built with by **Aziz Masori**
[GitHub](https://github.com/Pr1dator) · [Email](mailto:rahma1loukil@gmail.com)

---

<div align="center">

**EduPlus** — Learning, reimagined with AI.

<sub>Made with React, Node.js, Groq & a lot of ☕</sub>

</div>
