# CLAUDE.md

This file provides guidance to Claude Code when working with code in this repository.

## Common Commands
- **Frontend Development**
  - `npm run dev` - Run frontend in development mode (Vite/React)
  - `npm run build` - Build frontend for production
  - `npm run lint` - Lint frontend code with ESLint
- **Backend Development**
  - `npm run dev` - Start backend server with TypeScript
  - `npm run build` - Compile TypeScript to JavaScript
  - `npm run lint` - Lint backend code with ESLint
  - `npm run prisma:seed` - Run database seed script

## Code Architecture
- **Frontend Structure**
  - React components organized in `src/components` (Dashboard, Sidebar, Authentication)
  - Key pages: StudentDashboard, TrainerLiveSessions, CourseConsultation
  - Authentication managed via `AuthContext`
- **Backend Structure**
  - Express API with Prisma ORM for database interactions
  - Key resources: Courses, Payments, Live Sessions, Users
  - Authentication: JWT-based with `auth.controller.ts`
- **Key Integrations**
  - Real-time features via Socket.IO
  - Jitsi SDK for video sessions
  - Tailwind CSS for styling

## Important Notes
- Always run `npm run lint` before committing changes
- Use `npm run prisma:seed` to initialize database with sample data
- Frontend and backend communicate via API endpoints in `backend/src/routes`
- Review `src/lib/utils.ts` for shared utilities and hooks