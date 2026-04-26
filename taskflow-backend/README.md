# TaskFlow Backend

Express + PostgreSQL REST API for TaskFlow.

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Create PostgreSQL database
```bash
createdb taskflow
```

### 3. Configure environment
```bash
cp .env.example .env
# Edit .env with your DATABASE_URL and a strong JWT_SECRET
```

Example `.env`:
```
PORT=5000
DATABASE_URL=postgresql://postgres:password@localhost:5432/taskflow
JWT_SECRET=change_this_to_a_random_64_char_string
JWT_EXPIRES_IN=7d
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

### 4. Initialize the database schema
```bash
psql -d taskflow -f db/schema.sql
```

### 5. Start the server
```bash
npm run dev    # development (auto-restarts)
npm start      # production
```

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/auth/logout` | Logout |

### Boards
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/boards` | Get all boards |
| GET | `/api/boards/:id` | Get board |
| POST | `/api/boards` | Create board |
| PUT | `/api/boards/:id` | Update board |
| DELETE | `/api/boards/:id` | Delete board |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/boards/:boardId/tasks` | Get all tasks |
| POST | `/api/boards/:boardId/tasks` | Create task |
| PUT | `/api/boards/:boardId/tasks/:taskId` | Update task |
| DELETE | `/api/boards/:boardId/tasks/:taskId` | Delete task |
| POST | `/api/boards/:boardId/tasks/reorder` | Bulk reorder |
