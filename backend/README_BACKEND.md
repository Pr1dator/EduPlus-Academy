# EduPlus Academy Backend Starter

This is a robust Node.js + Express + TypeScript backend starter for the EduPlus Academy platform.

## 🛠️ Tech Stack
- **Node.js**: Runtime environment.
- **Express**: Web framework.
- **TypeScript**: Typed programming language.
- **Helmet**: Security middleware.
- **Morgan**: HTTP request logging.
- **Dotenv**: Environment variable management.

## 🚀 Getting Started

### 1. Installation
Navigate to the `backend` directory and install the dependencies:
```bash
cd backend
npm install
```

### 2. Configuration
Create a `.env` file in the `backend` directory (if not already present) and configure the environment variables:
```env
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

### 3. Development
Start the development server with hot-reloading:
```bash
npm run dev
```

### 4. Build
Compile the TypeScript code to production-ready JavaScript:
```bash
npm run build
```

## 📂 Project Structure
- `src/index.ts`: Entry point for the server.
- `src/app.ts`: Core Express application configuration.
- `src/routes/`: API route definitions.
- `src/controllers/`: Logic for handling API requests.
- `src/middleware/`: Custom middlewares (error handling, auth, etc.).

## 📡 API Endpoints (Starter)
- `GET /api/health`: Check the health status of the API.
- `POST /api/auth/register`: (Placeholder) User registration.
- `POST /api/auth/login`: (Placeholder) User login.

Here is a breakdown of your database tables and how they interconnect to power the platform:

1. Core Identity & Organization
User
: The heart of the system. It stores profiles for Students, Trainers, and Admins. It also tracks a student's languageLevel (Beginner, etc.) to determine which language courses they can see.
Class
: Represents a physical or logical classroom (e.g., "Génie Logiciel 1A"). It groups students together and serves as a target for "Class Broadcast" messages.
2. Educational Content (The Hierarchy)
Course
: The top-level container for learning content.
Class Courses: Linked to a specific classId.
Language Courses: Linked to a languageLevel instead of a class.
Module: Chapters inside a course (e.g., "Module 1: Introduction").
Lesson: The actual content. Each lesson has a type (Video, PDF, Image, or Text) and a url or content body.
3. The Messaging System (Real-Time Evolution)
Conversation
: A "container" for a chat.
type: CLASS: Accessible to everyone in a specific class.
type: DIRECT: A private 1-on-1 DM.
type: GROUP: A custom group created by users.
ConversationParticipant
: This is a junction table. It records which users belong to which DIRECT or GROUP conversation. (Class chats don't necessarily need this as they are linked to the 
Class
 model directly).
Message
: Every single chat bubble. It links to a 
Conversation
 (the house) and a 
User
 (the sender).
4. Tracking & Access
Enrollment: This table acts as a receipt. It records exactly when a student started a specific course.
Key Relationships (How they "talk" to each other):
Many-to-Many (Trainers & Classes): A trainer can teach many classes, and a class can have many trainers. This is handled by a hidden join table managed by Prisma.
One-to-Many (Courses & Modules): One course has many modules, but a module belongs to exactly one course.
Progressive Filtering: When you query the 
Course
 table, the backend looks at the 
User
 table's languageLevel to decide if the 
Course
 should be returned in the list.
This structure is highly scalable—it allows you to add thousands of messages and hundreds of courses without the database slowing down! 🚀🐘