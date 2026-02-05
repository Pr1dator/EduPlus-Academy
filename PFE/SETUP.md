# Setup Guide for EduPlus (PFE)

To run this project on another computer, follow these steps:

## 1. Prerequisites
Make sure you have **Node.js** installed on your system.
- Download it from: [nodejs.org](https://nodejs.org/)
- Recommended version: **LTS** (Long Term Support).

## 2. Project Setup
1. **Get the files**: Copy the project folder to the new computer or clone the repository.
2. **Open Terminal**: Open a terminal or command prompt (cmd/powershell) inside the project folder (`PFE`).
3. **Install Dependencies**:
   Run the following command to install all necessary packages:
   ```bash
   npm install
   ```
   *Note: This will create a `node_modules` folder and install everything listed in `package.json`.*

## 3. Running the Project
Once the installation is complete, start the development server:
```bash
npm run dev
```
After running this command, the terminal will show a local address (usually `http://localhost:5173`). Open that link in your browser to view the application.

## Tech Stack
- **Framework**: React 19 (Vite)
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Language**: TypeScript
