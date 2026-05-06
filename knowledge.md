# Project Knowledge — EduPlus Academy

## What is this?
A Tunisian educational platform (centre de soutien scolaire) with three user roles: **Student**, **Trainer**, **Admin**. Monorepo with a React frontend (`PFE/`) and Express backend (`backend/`).

## Key Directories
- `PFE/src/pages/` — Route pages grouped by role: `student/`, `trainer/`, `admin/`, `shared/`, `auth/`
- `PFE/src/components/` — Reusable UI: `dashboard/` (Sidebar, DashboardLayout), `home/` (landing), `layout/` (Navbar, Footer), `auth/`, `bits/` (visual effects)
- `PFE/src/context/AuthContext.tsx` — Global auth state, login/register/logout, token management
- `PFE/src/lib/api.ts` — Axios instance with interceptors (base URL: `http://localhost:5000/api`)
- `PFE/src/services/` — API service wrappers (adminService, testService)
- `backend/src/controllers/` — Express request handlers per domain
- `backend/src/routes/` — Express route definitions (mounted in `app.ts`)
- `backend/src/middleware/auth.middleware.ts` — JWT auth middleware (`AuthRequest` type extends Express Request)
- `backend/src/lib/prisma.ts` — Shared Prisma client instance
- `backend/src/lib/groupAssignment.ts` — Auto-assigns students to pack+level groups
- `backend/prisma/schema.prisma` — Full data model

## Commands
### Backend (`cd backend`)
- Install: `npm install`
- Dev: `npm run dev` (ts-node-dev, port 5000)
- Build: `npm run build` (tsc → dist/)
- Typecheck: `npx tsc --noEmit`
- DB push: `npx prisma db push`
- Generate client: `npx prisma generate`
- Seed: `npx prisma db seed`

### Frontend (`cd PFE`)
- Install: `npm install`
- Dev: `npm run dev` (Vite, port 5173)
- Build: `tsc -b && vite build`
- Typecheck: `npx tsc --noEmit`
- Lint: `npm run lint`

## Tech Stack
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, Lucide icons, React Router v7, Axios
- **Backend**: Express 4, TypeScript, Prisma 7 (PostgreSQL), JWT (jsonwebtoken), bcrypt, Multer (file uploads), Helmet, Morgan
- **Database**: PostgreSQL (connection via `DATABASE_URL` env var)

## Architecture & Data Flow
- Students sign up → choose a Level → select Packs (subjects) → auto-assigned to Groups (one group per pack+level, max 10 students)
- Groups are scoped by `[name, levelId, packId]` unique constraint
- Packs contain Courses; Courses contain Modules; Modules contain Lessons
- Auth: JWT tokens stored in localStorage, sent via `Authorization: Bearer <token>` header
- File uploads go to `backend/uploads/` via Multer (local storage)

## Conventions
- **Styling**: Dark theme (`bg-riot-obsidian`, `text-white`), accent colors: `logo-blue`, `logo-yellow`, `logo-blue-dark`. All defined in Tailwind config via CSS variables.
- **Components**: Functional React with hooks. Heavy use of Framer Motion for animations. `memo()` for expensive components.
- **Backend pattern**: Controller functions are `async (req: AuthRequest, res: Response)` with try/catch. Prisma queries inline in controllers (no service layer).
- **Naming**: French UI labels throughout (Tunisian education context). English code identifiers.
- **Route mounting**: All API routes mounted at `/api/<domain>` in `app.ts`.
- **Auth middleware**: `authMiddleware` decodes JWT and attaches `req.user = { userId, role }`.

## Gotchas & Known Issues
- `course.routes.ts`: `GET /meta/all` is registered AFTER `GET /:id` — Express matches it as `/:id` with `id='meta'`. Move `/meta/all` above `/:id` to fix.
- Course mutation routes (`POST /`, `PUT /:id`, `DELETE /:id`) lack `authMiddleware` — any anonymous user can modify courses.
- `auth.controller.ts`: Login/register return the full user object **including hashed password**. Strip it like `getProfile` does.
- JWT secret has hardcoded fallback: `process.env.JWT_SECRET || 'your_jwt_secret'` — must set env var in production.
- Chat system uses HTTP polling (3s/10s intervals), not WebSockets.
- Payment verification is mocked — no real payment gateway integration yet.
- Email verification is mocked — no email sending service.
- No input validation middleware (no zod/joi/express-validator).
- No rate limiting on any endpoint.
- `class.routes.ts` exists but is never imported — dead file.
- The `Enrollment` model exists in schema but has no controller/routes yet.
- Admin analytics data (trends, revenue) are hardcoded placeholders.

## Environment Variables (backend/.env)
```
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
DATABASE_URL="postgresql://postgres:kalikali@localhost:5432/eduplus?schema=public"

```

The 5 Layers
Layer	What it does	Where
1. Rate Limiting	20 msgs/min per user — prevents API abuse	Middleware
2. Input Sanitization	2000 char max, strips control chars, validates type	Middleware
3. Prompt Injection Detection	15+ regex patterns (FR + EN) detecting jailbreak attempts, role hijacking, prompt extraction	Middleware
4. Hardened System Prompt	Immutable identity, explicit domain restrictions, security instructions baked into the LLM context	Controller
5. Output Filtering	Real-time scan of streamed output — cuts response if model starts leaking its instructions	Controller
