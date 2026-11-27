# Viva Preparation — Secure Connect

## 1. What does the project do?

It is a secure backend platform where users can register, log in, receive a JWT, manage their own private notes, and exchange messages in real time through Socket.IO.

## 2. Explain signup

The client sends username, email and password to `POST /api/auth/signup`. The controller validates the input, normalizes the email, checks for an existing account, hashes the password with bcrypt, and stores the user in MongoDB. The response contains safe public user fields only.

## 3. Why bcrypt?

Bcrypt is a password-hashing function. It stores a one-way hash rather than the original password. During login, `bcrypt.compare()` checks the entered password against the stored hash.

## 4. Explain JWT login

After credentials are verified, the server signs a JWT containing the user's identity and role. The token has an expiry, issuer and audience. The client sends it in the `Authorization: Bearer <token>` header for protected APIs.

## 5. What is middleware?

Middleware is a function that runs between receiving a request and sending a response. Here, the authentication middleware checks the JWT, loads the user and attaches `req.user`. The role middleware checks whether that user is allowed to access an admin route.

## 6. How are notes private?

Every notes query includes the authenticated user's MongoDB ObjectId as `ownerId`. The API never trusts a user ID supplied by the client. Therefore, users can only read, update or delete their own notes.

## 7. What is CRUD?

Create, Read, Update and Delete. In this project they map to POST, GET, PUT and DELETE routes.

## 8. Explain Socket.IO

Socket.IO keeps a persistent, event-based connection between a client and server. A client authenticates using a JWT during the connection handshake, joins a named room, and emits a message event. The server broadcasts that message to everyone in the room without a page refresh.

## 9. What is EventEmitter?

Node.js EventEmitter lets code emit named events and register listeners for those events. This project emits events for registration, login, note changes and chat messages. Listeners write safe activity information to the terminal.

## 10. What is dotenv?

Dotenv reads configuration values from a local `.env` file into `process.env`. It keeps configuration and secrets out of the source code. The real `.env` file is excluded by `.gitignore`.

## 11. What is RBAC?

Role-Based Access Control means permissions depend on a user's role. Normal users have the `user` role, while the configured administrator has the `admin` role. The `/api/admin/users` route requires the admin role.

## 12. Demo sequence

1. Start the server and show the MongoDB connection message.
2. Register a user in Thunder Client.
3. Log in and point out the returned JWT.
4. Call `/api/auth/me` without a token (401), then with a token (200).
5. Create, list, update and delete a note.
6. Register a second user and show that the first user's notes are not visible.
7. Open the chat page in two tabs, authenticate both and send a message.
8. Point to the EventEmitter logs in the terminal.

## 13. Important concepts to remember

- Authentication answers: “Who are you?”
- Authorization answers: “What are you allowed to do?”
- Hashing is one-way; encryption is designed to be reversible with a key.
- A JWT is signed, not encrypted. Do not put passwords or sensitive private data inside it.
- HTTP APIs are request/response; Socket.IO is event-driven real-time communication.
- `401` means authentication is missing or invalid; `403` means identity is known but permission is insufficient.
