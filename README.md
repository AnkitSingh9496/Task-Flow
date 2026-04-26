TaskFlow — Full-Stack Task Management App

A production-grade Kanban task manager with JWT authentication, built using React + Vite, Node.js + Express, and PostgreSQL (Neon).
Supports drag-and-drop workflows, real-time updates, and secure API integration.

🌐 Live Demo
Frontend: https://task-flow-three-olive.vercel.app
Backend API: https://taskflow-backend-e4dr.onrender.com
Health Check: https://taskflow-backend-e4dr.onrender.com/api/health
🏗️ Architecture
taskflow/           → React + Vite frontend (Vercel)
taskflow-backend/   → Express API (Render)
Database            → PostgreSQL (Neon)
⚙️ Tech Stack
Frontend
React (Vite)
Axios
Context API
CSS Modules
Backend
Node.js
Express
JWT Authentication
bcrypt (password hashing)
PostgreSQL
Database
PostgreSQL (Neon)
Relational schema (users, boards, tasks)
Deployment
Frontend → Vercel
Backend → Render
Database → Neon
🚀 Local Development Setup
Prerequisites
Node.js 18+
PostgreSQL 14+
1 — Database Setup
createdb taskflow
psql -d taskflow -f taskflow-backend/db/schema.sql
2 — Backend Setup
cd taskflow-backend
npm install
cp .env.example .env

Edit .env:

PORT=5000
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/taskflow
JWT_SECRET=your_secure_secret
JWT_EXPIRES_IN=7d
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173

Run:

npm run dev
3 — Frontend Setup
cd taskflow
npm install
npm run dev
🔐 Environment Variables
Backend (Render)
DATABASE_URL=your_neon_connection_string
JWT_SECRET=your_secret
NODE_ENV=production
CORS_ORIGIN=https://task-flow-three-olive.vercel.app
Frontend (Vercel)
VITE_API_URL=https://taskflow-backend-e4dr.onrender.com
🔌 API Base URL

All frontend requests go to:

https://taskflow-backend-e4dr.onrender.com/api
🔄 Authentication Flow
Register/Login → JWT issued → stored in localStorage
Requests → include Bearer token
401 → auto logout (Axios interceptor)
📡 API Endpoints
Auth
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
POST /api/auth/logout
Boards
GET    /api/boards
POST   /api/boards
GET    /api/boards/:id
PUT    /api/boards/:id
DELETE /api/boards/:id
Tasks
GET    /api/boards/:boardId/tasks
POST   /api/boards/:boardId/tasks
PUT    /api/boards/:boardId/tasks/:id
DELETE /api/boards/:boardId/tasks/:id
POST   /api/boards/:boardId/tasks/reorder
🗄️ Database Schema
Relationships
users (1) ──── (many) boards
boards (1) ──── (many) tasks
Key Fields
boards.owner_id → users.id
tasks.board_id → boards.id
✨ Features
JWT Authentication (secure)
Protected routes
Board CRUD
Task CRUD
Drag & Drop Kanban UI
Optimistic UI updates
Search + filtering
Priority indicators
Due dates with visual alerts
Tags support
Toast notifications
Dark UI
🔐 Security
Passwords hashed using bcrypt
JWT-based authentication
CORS configured for frontend domain
Protected API routes
⚠️ Known Limitations
Render free tier → cold start delay (~30–50s)
No real-time sync (no WebSockets)
No file/image uploads yet
📈 Future Improvements
WebSocket real-time updates
Role-based access control
Team collaboration
Notifications system
File attachments
Custom domain setup
🧪 Database Queries (Debugging)
-- Users
SELECT id, name, email FROM users;

-- Boards + Owner
SELECT b.name, u.email
FROM boards b
JOIN users u ON b.owner_id = u.id;

-- Tasks per board
SELECT b.name, COUNT(t.id)
FROM boards b
LEFT JOIN tasks t ON t.board_id = b.id
GROUP BY b.name;
🧠 Key Learnings
Handling CORS in production
Managing environment variables across platforms
Structuring REST APIs with /api prefix
Designing relational schemas
Deploying fullstack apps
📜 License

MIT License
