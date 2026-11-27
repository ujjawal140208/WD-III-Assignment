# Thunder Client Testing Guide

This guide contains the request-by-request practical test sequence. Run the API first, then use Thunder Client inside VS Code.

## 1. Create a Thunder Client environment

Create an environment named **Secure Connect Local** with these variables:

| Variable | Initial value |
|---|---|
| `baseUrl` | `http://localhost:5000` |
| `token` | leave empty initially |
| `noteId` | leave empty initially |

Use `{{baseUrl}}` at the beginning of each request URL. After login, copy the token from the response into `token` (or use Thunder Client's response-to-variable feature if available in your installed version).

For JSON requests, choose **Body → JSON** and use `Content-Type: application/json`.

## 2. Health check

- Method: `GET`
- URL: `{{baseUrl}}/api/health`
- Authorization: none
- Expected: `200 OK`

## 3. Register a normal user

- Method: `POST`
- URL: `{{baseUrl}}/api/auth/signup`
- Body:

```json
{
  "username": "Victor",
  "email": "victor@example.com",
  "password": "StrongPass123"
}
```

- Expected: `201 Created`, a safe user object and no password or password hash in the response.
- Repeat with the same email: expected `409 Conflict`.

## 4. Login and obtain the JWT

- Method: `POST`
- URL: `{{baseUrl}}/api/auth/login`
- Body:

```json
{
  "email": "victor@example.com",
  "password": "StrongPass123"
}
```

- Expected: `200 OK`, `data.token`, `data.tokenType` and public user details.
- Copy `data.token` into the `token` environment variable.

## 5. Check the protected current-user route

- Method: `GET`
- URL: `{{baseUrl}}/api/auth/me`
- Authorization tab: **Bearer** → `{{token}}`
- Expected: `200 OK` with your user details.
- Remove the token and send again: expected `401 Unauthorized`.
- Try a random/modified token: expected `401 Unauthorized`.

## 6. Notes CRUD (all requests require Bearer token)

### Create a note

- Method: `POST`
- URL: `{{baseUrl}}/api/notes`
- Authorization: Bearer `{{token}}`
- Body:

```json
{
  "title": "My First Note",
  "content": "This is my first secure note for Web Dev III."
}
```

- Expected: `201 Created`. Copy `data.note.id` into `noteId`.

### Read all notes

- Method: `GET`
- URL: `{{baseUrl}}/api/notes`
- Authorization: Bearer `{{token}}`
- Expected: `200 OK`; only notes owned by the logged-in account are returned.
- Optional pagination: `{{baseUrl}}/api/notes?page=1&limit=10`.

### Read one note

- Method: `GET`
- URL: `{{baseUrl}}/api/notes/{{noteId}}`
- Authorization: Bearer `{{token}}`
- Expected: `200 OK` with that note.

### Update a note

- Method: `PUT`
- URL: `{{baseUrl}}/api/notes/{{noteId}}`
- Authorization: Bearer `{{token}}`
- Body:

```json
{
  "title": "Updated Note",
  "content": "The note was updated through Thunder Client."
}
```

- Expected: `200 OK` with updated content and a newer `updatedAt` timestamp.

### Delete a note

- Method: `DELETE`
- URL: `{{baseUrl}}/api/notes/{{noteId}}`
- Authorization: Bearer `{{token}}`
- Expected: `200 OK` and a success message. A subsequent GET should return `404 Not Found`.

## 7. Prove note ownership isolation

1. Register and log in a second account, for example `maya@example.com`.
2. Use the second account's token to call `GET /api/notes`.
3. The second account must not see Victor's notes.
4. Try `GET`, `PUT` or `DELETE` on Victor's note ID while authenticated as Maya.
5. Expected: `404 Not Found` (the API intentionally does not reveal that another user's note exists).

## 8. Demonstrate RBAC (admin-only route)

The `.env` setting `ADMIN_EMAIL` identifies the one email allowed to receive the `admin` role during signup. Set it before registering the admin account, restart the server, and register using that exact email.

- Method: `GET`
- URL: `{{baseUrl}}/api/admin/users`
- Authorization: Bearer admin token
- Expected for admin: `200 OK` with safe user fields only.
- Expected for a normal user: `403 Forbidden`.

Do not allow clients to submit their own `role`; signup ignores any role field supplied in the request.

## 9. Demonstrate Socket.IO real-time chat

1. Log in through Thunder Client and copy a valid JWT.
2. Open `http://localhost:5000/chat` in two browser tabs.
3. Paste a valid JWT in each tab. Both tabs can use the same token for a simple demo; use two accounts for a better demonstration.
4. Enter `general` as the room and click **Connect & Join Room** in both tabs.
5. Send a message from one tab. It should appear in the other tab immediately without refreshing.
6. Observe join/leave messages and the Socket.IO connection logs in the server terminal.
7. Try connecting without a token: the server should reject the connection.

The chat page is only a demonstration client; the actual chat server and authentication logic are in `src/sockets/chat.socket.js`.

## 10. EventEmitter evidence

Watch the terminal while performing these actions:

- Register a user → `[event:user:registered]`
- Log in → `[event:user:logged-in]`
- Create/update/delete a note → corresponding `note:*` event
- Send a chat message → `[event:chat:message]`

These events are emitted through the custom Node.js `EventEmitter` in `src/events/eventBus.js`.

## Expected status-code summary

| Scenario | Expected status |
|---|---:|
| Health check | 200 |
| Signup success | 201 |
| Duplicate email | 409 |
| Login success | 200 |
| Wrong credentials | 401 |
| Missing/invalid/expired JWT | 401 |
| Normal user opens admin route | 403 |
| Note not found or not owned by user | 404 |
| Invalid request body | 400 |
