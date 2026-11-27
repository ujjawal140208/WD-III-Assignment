# Architecture and File Guide

## Request flow

```text
Thunder Client / Browser
          |
          v
       Express app
          |
   Routes + Middleware
          |
     Controllers
          |
   Models / MongoDB
```

For protected REST endpoints, `authenticate` verifies the Bearer JWT, loads the user from MongoDB, and attaches a safe public user object to `req.user`. Controllers then use that trusted identity rather than accepting an owner ID from the client.

Socket.IO has a separate handshake middleware. It verifies the same JWT before allowing the socket to connect. A connected socket must join a valid room before it can send messages.

## Folder and file responsibilities

| File / folder | Responsibility |
|---|---|
| `src/server.js` | Connects MongoDB, creates the HTTP server, attaches Socket.IO and handles shutdown. |
| `src/app.js` | Configures Express middleware and mounts API routes. |
| `src/config/env.js` | Loads and validates environment variables. |
| `src/config/database.js` | Creates the MongoDB connection and indexes. |
| `src/models/user.model.js` | User collection operations and safe user serialization. |
| `src/models/note.model.js` | Note serialization and collection helpers. |
| `src/controllers/auth.controller.js` | Signup, login and current-user logic. |
| `src/controllers/notes.controller.js` | Notes CRUD and ownership filtering. |
| `src/controllers/admin.controller.js` | Admin-only user listing. |
| `src/middleware/auth.middleware.js` | JWT authentication and role checks. |
| `src/routes/` | Maps HTTP endpoints to controllers. |
| `src/sockets/chat.socket.js` | Authenticated Socket.IO rooms and messages. |
| `src/events/eventBus.js` | Custom EventEmitter and activity listeners. |
| `src/utils/` | Shared validation, token, error and async helpers. |
| `public/chat.html` | Minimal same-origin browser client for chat demonstration. |
| `docs/THUNDER_CLIENT_TESTING.md` | Step-by-step practical test cases. |

## Database collections

### `users`

```json
{
  "_id": "ObjectId",
  "username": "Victor",
  "email": "victor@example.com",
  "passwordHash": "bcrypt hash (never returned by API)",
  "role": "user",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

### `notes`

```json
{
  "_id": "ObjectId",
  "title": "My First Note",
  "content": "Private note content",
  "ownerId": "ObjectId of the user who owns the note",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## Security decisions to explain

1. Passwords are hashed with bcrypt (12 salt rounds); plaintext passwords are never stored.
2. JWTs are signed with HS256, a server-only secret, an issuer, an audience and an expiry.
3. Protected API calls require a Bearer token.
4. The middleware reloads the user from MongoDB, so deleted users and changed roles are respected.
5. Notes queries always include the authenticated user's `ownerId`. A client cannot choose another owner.
6. Admin access is enforced by `requireRole('admin')`. The role is assigned by server configuration, not request input.
7. Socket.IO verifies the JWT during the handshake; messages are accepted only after joining a valid room.
8. Request bodies have a 30 KB limit and input validation is performed before database writes.
9. Sensitive values are read from `.env`, which is ignored by Git.

## Assignment mapping

| Lab requirement | Implementation |
|---|---|
| Signup and login | `POST /api/auth/signup`, `POST /api/auth/login` |
| bcrypt password hashing | `src/controllers/auth.controller.js` |
| JWT generation and verification | `src/utils/token.service.js`, `src/middleware/auth.middleware.js` |
| Protected routes | `/api/auth/me`, all `/api/notes` routes |
| RBAC | `src/middleware/auth.middleware.js`, `/api/admin/users` |
| Secure Notes CRUD | `src/controllers/notes.controller.js` |
| Real-time communication | `src/sockets/chat.socket.js` |
| Event-driven programming | `src/events/eventBus.js` |
| Environment variables | `src/config/env.js`, `.env.example` |
