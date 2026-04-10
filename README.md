# TaskFlow — Task Manager

Full-stack Task Manager — **Express 5** + **MongoDB (Mongoose 9)** + **React 18** + **Docker**.  
Architecture: strict MVC on the backend. No JSON file storage — real MongoDB.

---

## Tech Stack

| Layer     | Technology                                  |
|-----------|---------------------------------------------|
| Frontend  | React 18, Vite 5, CSS                       |
| Backend   | Node.js 20, **Express 5.2**, **Mongoose 9** |
| Database  | MongoDB 7                                   |
| Testing   | Jest 29, Supertest 7 (model-mocked, no DB)  |
| Container | Docker + Docker Compose (3 services)        |

---

## Features

- Create, read, update, delete tasks
- Toggle complete / incomplete
- Edit title and description inline
- Filter: All / Active / Done (server-side query)
- Timestamps via Mongoose (`createdAt`, `updatedAt`)
- Global error handler — CastError, ValidationError, 404
- Health endpoint reports DB connection state

---

## Project Structure

```
task-manager/
├── backend/                   ← Express 5 MVC API
│   ├── config/
│   │   └── db.js              # Mongoose connection
│   ├── controllers/
│   │   └── taskController.js  # All business logic
│   ├── middleware/
│   │   ├── errorHandler.js    # Global error handler
│   │   └── validate.js        # Request validation
│   ├── models/
│   │   └── Task.js            # Mongoose schema + model
│   ├── routes/
│   │   └── tasks.js           # Thin router → controller
│   ├── tests/
│   │   └── tasks.test.js      # 22 tests (mocked model)
│   ├── app.js                 # Express app (no listen)
│   ├── server.js              # DB connect → app.listen
│   ├── .env.example
│   └── Dockerfile
├── frontend/                  ← React 18 + Vite
│   ├── src/
│   │   ├── api/tasks.js       # Fetch wrapper
│   │   ├── components/        # FilterBar, TaskForm, TaskItem, TaskList
│   │   ├── hooks/useTasks.js  # Custom hook
│   │   ├── App.jsx
│   │   └── index.css
│   ├── nginx.conf
│   └── Dockerfile
└── docker-compose.yml         # mongo + backend + frontend
```

---

## Getting Started

### Option 1 — Docker (Recommended)

```bash
git clone <your-repo-url>
cd task-manager

docker-compose up --build
```

| Service  | URL                           |
|----------|-------------------------------|
| Frontend | http://localhost:3000         |
| Backend  | http://localhost:5000         |
| MongoDB  | mongodb://localhost:27017     |
| Health   | http://localhost:5000/health  |

MongoDB data persists in the `mongo_data` Docker volume.

```bash
# Stop all services
docker compose down

# Stop and wipe the database
docker compose down -v
```

---

### Option 2 — Local Development

**Requirements:** Node.js 20+, MongoDB running locally

**1. Start MongoDB**
```bash
# With Docker (easiest)
docker run -d -p 27017:27017 --name mongo mongo:7

# Or use your local MongoDB install
mongod
```

**2. Backend**
```bash
cd backend
npm install
cp .env.example .env        # Edit MONGO_URI if needed
npm run dev                  # → http://localhost:5000
```

**3. Frontend** (new terminal)
```bash
cd frontend
npm install
npm run dev                  # → http://localhost:3000
```

---

## Environment Variables

| Variable    | Default                                  | Description          |
|-------------|------------------------------------------|----------------------|
| `PORT`      | `5000`                                   | API server port      |
| `MONGO_URI` | `mongodb://localhost:27017/taskflow`     | MongoDB connection   |
| `NODE_ENV`  | `development`                            | Environment          |

---

## API Reference

Base URL: `http://localhost:5000`

| Method   | Endpoint                       | Description             |
|----------|--------------------------------|-------------------------|
| `GET`    | `/tasks`                       | All tasks               |
| `GET`    | `/tasks?filter=completed`      | Completed tasks only    |
| `GET`    | `/tasks?filter=incomplete`     | Incomplete tasks only   |
| `GET`    | `/tasks/:id`                   | Single task             |
| `POST`   | `/tasks`                       | Create task             |
| `PATCH`  | `/tasks/:id`                   | Update task             |
| `DELETE` | `/tasks/:id`                   | Delete task             |
| `GET`    | `/health`                      | Health + DB status      |

### Request / Response Examples

**POST /tasks**
```json
// Request
{ "title": "Write tests", "description": "Cover all endpoints" }

// Response 201
{
  "data": {
    "id": "664f1a...",
    "title": "Write tests",
    "description": "Cover all endpoints",
    "completed": false,
    "createdAt": "2026-04-10T10:00:00.000Z",
    "updatedAt": "2026-04-10T10:00:00.000Z"
  },
  "message": "Task created successfully"
}
```

**PATCH /tasks/:id**
```json
// Mark done
{ "completed": true }

// Edit title
{ "title": "Updated title" }

// Update multiple fields
{ "title": "New title", "description": "New desc", "completed": true }
```

**Error format**
```json
{ "error": "Validation failed", "details": ["title cannot be empty"] }
{ "error": "Task not found" }
{ "error": "Invalid task ID format" }
```

---

## Running Tests

```bash
cd backend
npm install
npm test
```

Tests use **Jest mocks** for the Mongoose model — no real MongoDB or network access needed.  
22 test cases cover all endpoints, edge cases, and error paths.

```
GET /tasks     — empty list, all tasks, completed filter, incomplete filter
GET /tasks/:id — found, 404, invalid ObjectId (400)
POST /tasks    — success, success with description, missing title, empty title, title too long
PATCH /tasks/:id — complete, uncomplete, title update, description update, 404, empty body, bad type
DELETE /tasks/:id — success, 404
GET /health    — ok + db connected
```

---

## MVC Architecture

```
Request → Route → Middleware (validate) → Controller → Model (Mongoose) → MongoDB
                                               ↓
                                        errorHandler
```

- **Routes** (`routes/tasks.js`) — zero logic, just maps HTTP verbs to controller functions
- **Controllers** (`controllers/taskController.js`) — all business logic, talks to Model
- **Models** (`models/Task.js`) — Mongoose schema, field validation, serialization
- **Middleware** — validation (pre-controller) and error handling (post-controller)
- **Config** (`config/db.js`) — DB connection, separate from app boot

**Express 5 note:** async errors in route handlers propagate to the error handler automatically — no `try/catch` or `next(err)` needed in controllers.

---

## Bonus Items Completed

- [x] Filter by completed / incomplete (server-side, query param)
- [x] Edit task title and description inline
- [x] Persist with MongoDB (survives restarts, Docker volume)
- [x] 22 tests — all endpoints, all error paths
- [x] Docker Compose — 3 services (mongo, backend, frontend), health checks, named volume
- [x] MVC architecture — controllers, models, routes fully separated
- [x] Express 5 — latest major version, async error propagation
- [x] Global error handler — Mongoose CastError, ValidationError, 404, 500
