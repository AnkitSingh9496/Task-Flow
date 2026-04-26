# TaskFlow — Full-Stack Task Management App

A production-grade drag-and-drop Kanban board with JWT authentication, built with React + Vite (frontend) and Express + PostgreSQL (backend).

---

## Architecture

```
taskflow/           ← React + Vite frontend (port 5173)
taskflow-backend/   ← Express + PostgreSQL API (port 5000)
```

---

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+

---

### 1 — Database Setup

```bash
# Create the database
createdb taskflow

# Run the schema
psql -d taskflow -f taskflow-backend/db/schema.sql
```

---

### 2 — Backend Setup

```bash
cd taskflow-backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
```

Edit `taskflow-backend/.env`:
```env
PORT=5000
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/taskflow
JWT_SECRET=replace_with_64_random_chars
JWT_EXPIRES_IN=7d
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

```bash
# Start the API server
npm run dev
```

✅ API is live at http://localhost:5000  
✅ Health check: http://localhost:5000/api/health

---

### 3 — Frontend Setup

```bash
cd taskflow

# Install dependencies
npm install

# Start the dev server
npm run dev
```

✅ App is live at http://localhost:5173

---

## How It Works

### Authentication Flow
```
/login  ──► POST /api/auth/login ──► JWT stored in localStorage
/register ► POST /api/auth/register ──► JWT stored in localStorage
Any 401  ──► auto-redirect to /login (Axios interceptor)
```

### SPA Routing
```
/           → redirect to /dashboard
/login      → Login page (public only)
/register   → Register page (public only)
/dashboard  → Board grid (protected)
/board/:id  → Kanban board (protected)
```

### Kanban Board
- **4 columns**: To Do · In Progress · In Review · Done
- **Drag & drop** cards between columns (optimistic update, rollback on error)
- **Keyboard shortcut**: Press **`N`** on the board to open "Add Task"
- **Search**: Filter tasks by title/description in real time
- **Filter**: Filter by priority (High / Medium / Low)

### Task Fields
| Field | Type | Notes |
|-------|------|-------|
| Title | text | Required |
| Description | text | Optional |
| Status | enum | todo / inprogress / review / done |
| Priority | enum | low / medium / high — shown as colored bar |
| Due Date | date | Overdue shown in red, due today/tomorrow in orange |
| Tags | text[] | Comma-separated on input, stored as array |

---

## API Reference

### Auth
```
POST   /api/auth/register    { name, email, password }
POST   /api/auth/login       { email, password }
GET    /api/auth/me
POST   /api/auth/logout
```

### Boards  *(all require Bearer token)*
```
GET    /api/boards
GET    /api/boards/:id
POST   /api/boards           { name, description?, color? }
PUT    /api/boards/:id       { name?, description?, color? }
DELETE /api/boards/:id
```

### Tasks  *(all require Bearer token)*
```
GET    /api/boards/:boardId/tasks
POST   /api/boards/:boardId/tasks      { title, description?, status?, priority?, due_date?, tags? }
PUT    /api/boards/:boardId/tasks/:id  { title?, description?, status?, priority?, position?, due_date?, tags? }
DELETE /api/boards/:boardId/tasks/:id
POST   /api/boards/:boardId/tasks/reorder  { tasks: [{ id, status, position }] }
```

---

## Production Build

```bash
# Build frontend
cd taskflow && npm run build   # → taskflow/dist/

# Set NODE_ENV=production in backend .env
# Serve dist/ via nginx or a static server
# Point API at your production PostgreSQL
```

---

## Project Features Checklist

| Feature | Status |
|---------|--------|
| JWT Auth (register/login/logout) | ✅ |
| Protected & public routes | ✅ |
| Board CRUD | ✅ |
| Task CRUD with validation | ✅ |
| Drag-and-drop (DnD) | ✅ |
| Optimistic UI updates | ✅ |
| Search + priority filter | ✅ |
| Keyboard shortcut (N) | ✅ |
| Priority indicator (colored bar) | ✅ |
| Due date with overdue state | ✅ |
| Tags support | ✅ |
| Toast notifications | ✅ |
| Dark theme design system | ✅ |
| PostgreSQL schema + indexes | ✅ |
| Auto-updated `updated_at` triggers | ✅ |
| Error handling (FE + BE) | ✅ |
| Axios 401 interceptor | ✅ |
