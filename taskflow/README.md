# TaskFlow — Frontend

React + Vite SPA for the TaskFlow Task Management App.

## Tech Stack
- **React 18** — UI library
- **Vite** — Build tool & dev server
- **React Router v6** — Client-side routing (SPA)
- **@hello-pangea/dnd** — Drag-and-drop board
- **Axios** — HTTP client with interceptors
- **Lucide React** — Icon library
- **CSS Modules** — Scoped component styles

## Features
- 🔐 JWT authentication (login / register / auto-logout on 401)
- 🗂️ Board management (create, edit, delete, color-code)
- 🃏 Drag-and-drop Kanban board (4 columns: To Do → In Progress → In Review → Done)
- ✅ Task CRUD with validation (title, description, priority, due date, tags)
- 🔍 Search + priority filter
- ⌨️ Keyboard shortcut: press **N** on board to add task
- 🌙 Dark theme design system with CSS variables
- 📱 Responsive layout

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment (optional — defaults to localhost:5000)
cp .env.example .env

# 3. Start dev server
npm run dev
```

Open http://localhost:5173

> The Vite dev server proxies all `/api/*` requests to `http://localhost:5000`
> so you don't need to set `VITE_API_URL` during local development.

## Project Structure

```
src/
├── components/
│   ├── auth/          # (reserved for auth-specific sub-components)
│   ├── board/
│   │   ├── Column.jsx         # Droppable Kanban column
│   │   ├── Column.module.css
│   │   ├── TaskCard.jsx       # Draggable task card
│   │   ├── TaskCard.module.css
│   │   ├── TaskModal.jsx      # Create / edit task modal
│   ├── layout/
│   │   ├── Layout.jsx         # App shell (Navbar + ToastProvider)
│   │   ├── Navbar.jsx
│   ├── ui/
│   │   ├── Badge.jsx          # Status / priority badge
│   │   ├── Button.jsx
│   │   ├── Input.jsx          # Input + Textarea + Select
│   │   ├── Modal.jsx          # Accessible modal with Escape / backdrop close
│   │   ├── Toast.jsx          # Toast notification system
├── context/
│   ├── AuthContext.jsx        # User session state
│   ├── TaskContext.jsx        # Boards + tasks state + API calls
├── hooks/
│   ├── useAuth.js
│   ├── useTasks.js
│   ├── useLocalStorage.js
├── pages/
│   ├── LoginPage.jsx
│   ├── RegisterPage.jsx
│   ├── DashboardPage.jsx      # Board grid
│   ├── BoardPage.jsx          # Kanban board
├── services/
│   └── api.js                 # Axios instance + API helpers
├── utils/
│   └── helpers.js             # Colors, date formatting, etc.
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server on :5173 |
| `npm run build` | Production build → dist/ |
| `npm run preview` | Preview production build |
