# Secure Communication & Notes Platform

A modular Node.js backend built with ES Modules, Express 5, MongoDB (Mongoose), JWT authentication, role-based access control (RBAC), an internal EventEmitter activity bus, and Socket.IO real-time messaging.

## Project Layout

```text
├── public/
│   └── chat.html                 # Real-time Socket.IO chat interface
├── src/
│   ├── config/
│   │   ├── database.js           # Mongoose connection lifecycle helpers
│   │   └── env.js                # Centralized environment settings
│   ├── controllers/
│   │   ├── admin.controller.js   # Admin metrics & dashboard handler
│   │   ├── auth.controller.js    # Registration, login, profile handlers
│   │   └── notes.controller.js   # CRUD handlers for user-owned notes
│   ├── events/
│   │   └── activityBus.js        # Custom EventEmitter bus & observers
│   ├── middleware/
│   │   ├── authenticate.js       # Bearer JWT verification
│   │   ├── authorize.js          # Role-based access guard factory
│   │   └── errorHandler.js       # HttpError, 404, and Mongoose error handler
│   ├── models/
│   │   ├── note.model.js         # Note schema with owner reference & indexes
│   │   └── user.model.js         # User schema with bcryptjs pre-save hashing
│   ├── routes/
│   │   ├── admin.routes.js
│   │   ├── auth.routes.js
│   │   └── notes.routes.js
│   ├── sockets/
│   │   └── chat.socket.js        # Socket.IO chat & live presence handler
│   ├── app.js                    # Express application factory
│   └── server.js                 # HTTP + Socket.IO server entry point
└── tests/
    └── app.test.js               # Automated unit & integration test suite
```

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your MongoDB connection string and JWT secret:
   ```bash
   cp .env.example .env
   ```
3. Run the server:
   ```bash
   npm run dev
   ```
4. Run the automated tests:
   ```bash
   npm test
   ```

## REST API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Service status & chat client path |
| `GET` | `/api/health` | Public | Server uptime and timestamp |
| `POST` | `/api/auth/signup` | Public | Register user (`user` or `admin`) & issue JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user & issue JWT |
| `GET` | `/api/auth/profile` | Bearer Token | Fetch current user profile |
| `POST` | `/api/notes` | Bearer Token | Create a note (`title`, `content`, optional `category`, `pinned`) |
| `GET` | `/api/notes` | Bearer Token | List current user's notes (supports `?category=` and `?pinned=`) |
| `GET` | `/api/notes/:id` | Bearer Token | Get a single note owned by current user |
| `PUT` / `PATCH` | `/api/notes/:id` | Bearer Token | Update owned note fields |
| `DELETE` | `/api/notes/:id` | Bearer Token | Delete owned note |
| `GET` | `/api/admin/dashboard` | Admin Role | View system user & note metrics |

## Real-Time Chat (Socket.IO)

Open `http://localhost:5000/chat.html` in two browser tabs (after starting the server) to test live messaging (`chat:message`) and active participant presence (`presence:update`).
