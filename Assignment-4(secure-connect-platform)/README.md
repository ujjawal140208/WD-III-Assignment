# Secure Connect & Communication Platform

**Course:** Web Dev III  
**Lab:** Assignment 4 — Unit 4  
**Project type:** Backend-focused Node.js practical  
**Testing tool:** Thunder Client (VS Code)

A secure backend application that demonstrates signup/login, password hashing, JWT authentication, protected routes, role-based access control, private Notes CRUD, real-time chat with Socket.IO, and event-driven logging with Node.js `EventEmitter`.

This project follows the supplied Lab 4 brief. It intentionally avoids pre-built authentication boilerplates and implements the authentication and chat flows directly.

---

## 1. Features

### Authentication and authorization
- Register users with username, email and password.
- Normalize email addresses and prevent duplicate accounts.
- Hash passwords using bcrypt with 12 salt rounds.
- Verify credentials using `bcrypt.compare()`.
- Issue signed JWT access tokens with an expiry, issuer and audience.
- Protect routes using Bearer-token middleware.
- Provide a current-user route at `GET /api/auth/me`.
- Support role-based access control with `user` and `admin` roles.

### Secure Notes API
- Create, list, read, update and delete notes.
- Associate every note with its owner.
- Enforce owner filtering on every read/update/delete operation.
- Support pagination when listing notes.

### Real-time chat
- Authenticate Socket.IO connections using the same JWT access token.
- Join named rooms.
- Broadcast messages to members of the same room.
- Display join/leave events.
- Includes a small browser client at `/chat` for demonstrating two clients. It is a test/demo page, not a full product frontend.

### Event-driven features
- Uses Node.js `EventEmitter` in `src/events/eventBus.js`.
- Logs registration, login, notes activity and chat messages to the server terminal.
- Never logs passwords or access tokens.

### Configuration and basic safeguards
- Uses dotenv for environment variables.
- Validates required configuration at startup.
- Limits JSON request bodies to 30 KB.
- Validates user, note and room input.
- Uses safe response serializers so password hashes are never returned.
- Adds a few basic HTTP security headers.
- Gracefully closes the HTTP server and MongoDB connection on shutdown.

---

## 2. Technology stack

| Technology | Use |
|---|---|
| Node.js | Server-side JavaScript runtime |
| Express.js | REST API and middleware |
| MongoDB | Persistent data storage |
| Official MongoDB Node.js Driver | Direct database operations (no ORM required) |
| bcrypt | Password hashing and verification |
| jsonwebtoken | JWT creation and verification |
| dotenv | Environment variable loading |
| Socket.IO | Real-time bidirectional communication |
| Node.js EventEmitter | Custom event-driven activity logging |
| Thunder Client | Manual API testing in VS Code |

The project uses the official MongoDB driver directly instead of Mongoose. This keeps the dependency list lean and makes database queries explicit.

---

## 3. Project structure

```text
secure-connect-platform/
│
├── docs/
│   ├── ARCHITECTURE.md
│   ├── THUNDER_CLIENT_TESTING.md
│   └── VIVA_PREPARATION.md
│
├── public/
│   └── chat.html
│
├── src/
│   ├── config/
│   │   ├── database.js
│   │   └── env.js
│   │
│   ├── controllers/
│   │   ├── admin.controller.js
│   │   ├── auth.controller.js
│   │   └── notes.controller.js
│   │
│   ├── events/
│   │   └── eventBus.js
│   │
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   ├── error.middleware.js
│   │   └── notFound.middleware.js
│   │
│   ├── models/
│   │   ├── note.model.js
│   │   └── user.model.js
│   │
│   ├── routes/
│   │   ├── admin.routes.js
│   │   ├── auth.routes.js
│   │   ├── health.routes.js
│   │   └── notes.routes.js
│   │
│   ├── sockets/
│   │   └── chat.socket.js
│   │
│   ├── utils/
│   │   ├── ApiError.js
│   │   ├── asyncHandler.js
│   │   ├── token.service.js
│   │   └── validators.js
│   │
│   ├── app.js
│   └── server.js
│
├── tests/
│   └── validators.test.js
│
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

For each file's responsibility, read [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

---

## 4. Prerequisites

Install:

1. **Node.js 22 or newer** (an active LTS release is recommended).
2. **npm** (included with Node.js).
3. **MongoDB**, either a local MongoDB server or a MongoDB Atlas cluster.
4. **Visual Studio Code** with the Thunder Client extension.

Verify Node and npm from the terminal:

```bash
node -v
npm -v
```

Make sure MongoDB is running or that your Atlas connection string is reachable before starting the application.

---

## 5. Installation and setup

### Step 1 — Open the project folder

Open `secure-connect-platform` in VS Code. In the VS Code terminal, confirm that the terminal is located in the same folder as `package.json`.

### Step 2 — Install packages

```bash
npm install
```

### Step 3 — Create your environment file

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

On Command Prompt:

```cmd
copy .env.example .env
```

Open `.env` and configure the values:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017
MONGODB_DB_NAME=secure_connect_db
JWT_SECRET=replace_this_with_a_long_random_secret_of_at_least_32_characters
JWT_EXPIRES_IN=2h
ADMIN_EMAIL=admin@example.com
```

For MongoDB Atlas, replace `MONGODB_URI` with the connection string provided by Atlas. If the password contains special characters, URL-encode them in the connection string. Do not share your real URI or JWT secret in screenshots or public repositories.

**Important:** `JWT_SECRET` must be at least 32 characters. Set `ADMIN_EMAIL` to the email you plan to use for the administrator account. If you do not need the admin demonstration, leave it blank.

### Step 4 — Start the server

Normal start:

```bash
npm start
```

Development mode with Node's built-in file watcher:

```bash
npm run dev
```

Expected terminal output will resemble:

```text
[database] Connected to MongoDB database: secure_connect_db
--------------------------------------------------
 Secure Connect & Communication Platform
 API:  http://localhost:5000/api
 Chat: http://localhost:5000/chat
 Mode: development
--------------------------------------------------
```

The port may differ if you change `PORT` in `.env`.

---

## 6. API endpoint reference

All routes are prefixed with `http://localhost:5000` by default.

### Health

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | No | Confirms the API is running |

### Authentication

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | No | Register an account |
| POST | `/api/auth/login` | No | Verify credentials and return JWT |
| GET | `/api/auth/me` | Bearer JWT | Return the authenticated user |

**Signup JSON body:**

```json
{
  "username": "Victor",
  "email": "victor@example.com",
  "password": "StrongPass123"
}
```

**Login JSON body:**

```json
{
  "email": "victor@example.com",
  "password": "StrongPass123"
}
```

### Notes

Every Notes endpoint requires `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/notes` | Create a note |
| GET | `/api/notes` | List the current user's notes |
| GET | `/api/notes/:id` | Read one owned note |
| PUT | `/api/notes/:id` | Update one owned note |
| DELETE | `/api/notes/:id` | Delete one owned note |

**Create/update JSON body:**

```json
{
  "title": "My First Note",
  "content": "This is my first secure note."
}
```

Optional pagination: `GET /api/notes?page=1&limit=10`.

### Admin

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/admin/users` | Admin Bearer JWT | List users without password hashes |

The admin role is assigned only when the registering email matches `ADMIN_EMAIL` in `.env`. Signup does not accept a user-selected role.

---

## 7. Test the application with Thunder Client

Use Thunder Client inside VS Code; Postman is not required.

A full click-by-click testing guide with JSON bodies, expected results and negative tests is provided here:

**[`docs/THUNDER_CLIENT_TESTING.md`](docs/THUNDER_CLIENT_TESTING.md)**

Recommended order:

1. `GET /api/health`
2. `POST /api/auth/signup`
3. `POST /api/auth/login`
4. Save the returned JWT in a Thunder Client environment variable.
5. `GET /api/auth/me` with and without the token.
6. Test all five Notes CRUD operations.
7. Register a second user and prove note ownership isolation.
8. Test the admin endpoint with admin and normal-user tokens.
9. Demonstrate chat in two browser tabs.

### Bearer token setup in Thunder Client

For a protected request:

1. Open the request's **Auth** tab.
2. Choose **Bearer**.
3. Paste the token returned by login (or use `{{token}}` after saving it in the environment).
4. Send the request.

---

## 8. Demonstrate real-time chat

The Socket.IO server is part of the same Node.js HTTP server. No separate chat server is required.

1. Start the application.
2. Use Thunder Client to log in and copy the JWT.
3. Open `http://localhost:5000/chat` in two browser tabs.
4. Paste the JWT into each tab and enter the same room name, such as `general`.
5. Click **Connect & Join Room** in both tabs.
6. Send a message from one tab and observe it appear in the other tab immediately.
7. Watch the VS Code terminal for connection, room and EventEmitter logs.

Use two different user accounts for a stronger demonstration. The chat page uses the bundled Socket.IO browser client served by the Socket.IO server itself.

---

## 9. EventEmitter demonstration

The custom event bus is in `src/events/eventBus.js`.

Perform actions and watch the backend terminal:

| Action | Event name |
|---|---|
| Register a user | `user:registered` |
| Log in | `user:logged-in` |
| Create a note | `note:created` |
| Update a note | `note:updated` |
| Delete a note | `note:deleted` |
| Send a chat message | `chat:message` |

This demonstrates the event-driven programming requirement using Node.js `EventEmitter`.

---

## 10. Run the included checks

Run the small unit test suite for shared validation functions:

```bash
npm test
```

These tests do not need a running MongoDB server. They validate email normalization, signup validation, note validation and chat-room name validation. API and database behaviour should additionally be tested using Thunder Client as described above.

---

## 11. Common problems and fixes

### MongoDB connection error

- Confirm the MongoDB service is running if using local MongoDB.
- Check `MONGODB_URI` and `MONGODB_DB_NAME` in `.env`.
- For Atlas, check the username/password, network access allowlist and connection string.
- Do not include angle brackets from the Atlas placeholder URI.

### `JWT_SECRET must be configured`

Copy `.env.example` to `.env` and use a secret at least 32 characters long. Restart the server after editing `.env`.

### `EADDRINUSE: address already in use`

Another process is using the selected port. Stop that process or change `PORT` in `.env`.

### `401 Access token missing`

The protected route needs a Bearer token. In Thunder Client choose Auth → Bearer and provide the token returned by login.

### `401 Invalid access token`

Log in again and copy the new token. Check that `JWT_SECRET` has not changed since the token was issued.

### `403` from `/api/admin/users`

The account does not have the admin role. Set `ADMIN_EMAIL` before registering that account, restart the server, and register using the matching email. Existing accounts are not automatically promoted.

### Chat connection fails

- Make sure the API server is running.
- Use a fresh, unexpired JWT from `/api/auth/login`.
- Confirm both clients are using the same room name.
- Check the VS Code terminal for the connection error.

### `npm install` or bcrypt installation problems

Use a stable Node.js LTS release (Node 22 or newer), close and reopen the terminal after changing Node versions, then run `npm install` again. Avoid prerelease Node builds for a classroom practical.

---

## 12. Security and classroom-use notes

This is an educational lab project, not a production security review. For production deployment, add HTTPS, robust rate limiting, refresh-token/session revocation strategy, security headers via a maintained middleware, audit logging, secret rotation, monitoring and a formal threat review. Never commit `.env`, real credentials or JWTs.

A JWT is signed, not encrypted. Keep its payload limited to non-secret identity and authorization claims.

---

## 13. Assignment coverage checklist

- [x] Node.js server-side runtime
- [x] Express routing and middleware
- [x] Signup and login
- [x] bcrypt password hashing and verification
- [x] JWT generation and verification
- [x] Protected API routes
- [x] Role-based access control
- [x] Secure Notes CRUD with user ownership
- [x] Socket.IO authenticated real-time chat
- [x] Node.js EventEmitter custom events
- [x] dotenv configuration
- [x] Thunder Client testing instructions
- [x] Expected API status-code behaviour documented
- [x] Architecture and viva notes

---

## 14. Learning resources

- [Node.js documentation](https://nodejs.org/docs/latest/api/)
- [Express documentation](https://expressjs.com/)
- [MongoDB Node.js Driver documentation](https://www.mongodb.com/docs/drivers/node/current/)
- [Socket.IO documentation](https://socket.io/docs/v4/)
- [jsonwebtoken package](https://www.npmjs.com/package/jsonwebtoken)
- [bcrypt package](https://www.npmjs.com/package/bcrypt)
- [dotenv package](https://www.npmjs.com/package/dotenv)

**Built for Web Dev III — Lab 4: Secure Connect and Communication Platform.**
