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
