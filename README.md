# TaskFlow ⚡

> **Production-grade Kanban task manager** — JWT auth, drag-and-drop workflows, and a clean REST API, built with React + Vite, Node.js + Express, and PostgreSQL (Neon).

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Frontend-4ade80?style=flat-square&logo=vercel)](https://task-flow-three-olive.vercel.app)
[![API](https://img.shields.io/badge/API-Backend-60a5fa?style=flat-square&logo=render)](https://taskflow-backend-e4dr.onrender.com)
[![Health](https://img.shields.io/badge/Health-Check-f97316?style=flat-square)](https://taskflow-backend-e4dr.onrender.com/api/health)
[![License](https://img.shields.io/badge/License-MIT-a78bfa?style=flat-square)](LICENSE)

---

## 🌐 Live Links

| Service | URL |
|---------|-----|
| Frontend | https://task-flow-three-olive.vercel.app |
| Backend API | https://taskflow-backend-e4dr.onrender.com |
| Health Check | https://taskflow-backend-e4dr.onrender.com/api/health |

> ⚠️ **Note:** Backend runs on Render's free tier — expect a **30–50s cold start** if the server hasn't been used recently.

---

## 🏗️ Architecture

```
taskflow/               →  React + Vite   (deployed on Vercel)
taskflow-backend/       →  Express API    (deployed on Render)
Database                →  PostgreSQL     (hosted on Neon)
```

```
Browser
  │
  ├── GET/POST /api/*  ──▶  Express (Render)
  │                              │
  │                              ▼
  │                       PostgreSQL (Neon)
  │
  └── JWT stored in localStorage
        └── sent as Bearer token on every request
              └── 401 → Axios interceptor → auto logout
```

---

## ⚙️ Tech Stack

### Frontend
| Tool | Purpose |
|------|---------|
| React + Vite | UI framework & build tool |
| Axios | HTTP client with interceptors |
| Context API | Global auth & state management |
| CSS Modules | Scoped component styling |

### Backend
| Tool | Purpose |
|------|---------|
| Node.js + Express | REST API server |
| JWT | Stateless authentication |
| bcrypt | Secure password hashing |
| PostgreSQL (pg) | Relational database driver |

### Infrastructure
| Service | Role |
|---------|------|
| Vercel | Frontend hosting |
| Render | Backend hosting |
| Neon | Serverless PostgreSQL |

---

## ✨ Features

- 🔐 JWT authentication with protected routes
- 🗂️ Full Board CRUD — create, rename, delete boards
- ✅ Full Task CRUD — add, edit, delete, reorder tasks
- 🖱️ Drag-and-drop Kanban UI
- ⚡ Optimistic UI updates
- 🔍 Search and filtering
- 🏷️ Tags support
- 📅 Due dates with visual alerts
- 🚨 Priority indicators
- 🔔 Toast notifications
- 🌙 Dark UI

---

## 🚀 Local Development

### Prerequisites

- Node.js 18+
- PostgreSQL 14+

---

### Step 1 — Database Setup

```bash
createdb taskflow
psql -d taskflow -f taskflow-backend/db/schema.sql
```

---

### Step 2 — Backend Setup

```bash
cd taskflow-backend
npm install
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/taskflow
JWT_SECRET=your_secure_secret
JWT_EXPIRES_IN=7d
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

Start the server:

```bash
npm run dev
```

API will be available at `http://localhost:5000/api`

---

### Step 3 — Frontend Setup

```bash
cd taskflow
npm install
npm run dev
```

App will be available at `http://localhost:5173`

---

## 🔐 Environment Variables

### Backend (Render)

```env
DATABASE_URL=your_neon_connection_string
JWT_SECRET=your_secret
NODE_ENV=production
CORS_ORIGIN=https://task-flow-three-olive.vercel.app
```

### Frontend (Vercel)

```env
VITE_API_URL=https://taskflow-backend-e4dr.onrender.com
```

---

## 📡 API Reference

**Base URL:** `https://taskflow-backend-e4dr.onrender.com/api`

All protected endpoints require:
```
Authorization: Bearer <token>
```

### Auth

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/auth/register` | Create new account |
| `POST` | `/auth/login` | Login and receive JWT |
| `GET` | `/auth/me` | Get current user |
| `POST` | `/auth/logout` | Logout |

### Boards

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/boards` | List all boards |
| `POST` | `/boards` | Create a board |
| `GET` | `/boards/:id` | Get single board |
| `PUT` | `/boards/:id` | Update board |
| `DELETE` | `/boards/:id` | Delete board |

### Tasks

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/boards/:boardId/tasks` | List tasks on a board |
| `POST` | `/boards/:boardId/tasks` | Create a task |
| `PUT` | `/boards/:boardId/tasks/:id` | Update a task |
| `DELETE` | `/boards/:boardId/tasks/:id` | Delete a task |
| `POST` | `/boards/:boardId/tasks/reorder` | Reorder tasks (drag & drop) |

---

## 🔄 Authentication Flow

```
1. User registers or logs in
        ↓
2. Server issues a signed JWT
        ↓
3. JWT stored in localStorage
        ↓
4. Every request sends: Authorization: Bearer <token>
        ↓
5. 401 response? → Axios interceptor auto-logs out user
```

---

## 🗄️ Database Schema

```
users
 ├── id (PK)
 ├── name
 ├── email (unique)
 └── password_hash

boards
 ├── id (PK)
 ├── name
 ├── owner_id → users.id
 └── created_at

tasks
 ├── id (PK)
 ├── title
 ├── description
 ├── status
 ├── priority
 ├── due_date
 ├── tags
 ├── position
 ├── board_id → boards.id
 └── created_at
```

**Relationships:**
```
users (1) ──── (many) boards
boards (1) ──── (many) tasks
```

---

## 🔐 Security

- Passwords hashed with **bcrypt** (never stored in plaintext)
- **JWT** tokens with configurable expiry
- **CORS** restricted to the frontend domain only
- All task/board routes are **protected** — unauthenticated requests are rejected

---

## 🧪 Useful Debugging Queries

```sql
-- List all users
SELECT id, name, email FROM users;

-- Boards with their owners
SELECT b.name AS board, u.email AS owner
FROM boards b
JOIN users u ON b.owner_id = u.id;

-- Task count per board
SELECT b.name AS board, COUNT(t.id) AS task_count
FROM boards b
LEFT JOIN tasks t ON t.board_id = b.id
GROUP BY b.name;
```

---

## ⚠️ Known Limitations

| Limitation | Reason |
|------------|--------|
| 30–50s cold start on first request | Render free tier spins down inactive servers |
| No real-time sync between users | WebSockets not yet implemented |
| No file/image uploads | Not in current scope |

---

## 📈 Roadmap

- [ ] WebSocket real-time updates
- [ ] Role-based access control (admin / member / viewer)
- [ ] Team collaboration & shared boards
- [ ] Notification system
- [ ] File and image attachments
- [ ] Custom domain setup

---

## 🧠 Key Learnings

- Handling CORS correctly across dev and production environments
- Managing environment variables on Vercel, Render, and Neon
- Structuring a REST API with a consistent `/api` prefix
- Designing normalized relational schemas
- Deploying and wiring together a full-stack app across multiple cloud platforms

---

## 📜 License

This project is licensed under the [MIT License](LICENSE).

---

<div align="center">
  Built with ☕ and too many console.logs
</div>
