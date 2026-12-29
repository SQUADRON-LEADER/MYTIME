# API Reference

[Back to README](../README.md)

## HTTP API Endpoints

### Health & Status

- `GET /api/v1/health` — Returns service status and `database: "connected"` or `"disconnected"`.
- `GET /home` — Returns MyTime server status.

The HTTP server starts before the MongoDB connection completes. The health route reports the current database state, and a failed connection is retried after 30 seconds; an `ok` service status does not mean account storage is ready.

### Users & Activity (`/api/v1/users`)

Request and response bodies are JSON. Routes marked **signed in** need `Authorization: Bearer <token>`.

| Method and path | Access | Body | Result |
| --- | --- | --- | --- |
| `POST /register` | Public | `name`, `username`, `password` | `201` with a `recoveryCode`; `409` if the username is taken |
| `POST /login` | Public | `username`, `password`, `remember` | `token` and `breached` |
| `POST /reset_password` | Public | `username`, `recoveryCode`, `newPassword` | New `recoveryCode`; signs out every device |
| `GET /me` | Signed in | | `name`, `username`, number of `sessions` |
| `POST /logout` | Signed in | | Ends this session |
| `POST /logout_all` | Signed in | | Ends every session |
| `POST /change_password` | Signed in | `password`, `newPassword`, `remember` | New `token` |
| `POST /recovery_code` | Signed in | `password` | New `recoveryCode` |
| `POST /delete_account` | Signed in | `password` | Deletes the account and its history |
| `POST /add_to_activity` | Signed in | `meeting_code` | `201` |
| `GET /get_all_activity` | Signed in | | 50 most recent rooms, newest first |
| `POST /clear_history` | Signed in | | Removes saved rooms |

Common errors are `400` (bad input), `401` (wrong credentials or expired session), `429` (too many attempts) and `503` (database not connected). Calls keep working while accounts are unavailable.

## WebSocket Events (Socket.IO)

| Event | Direction | Description |
| --- | --- | --- |
| `join-call` | Client → Server | Joins the room identified by the room code in the invite URL; codes must be non-empty strings of at most 200 characters |
| `room-full` | Server → Client | Rejects the join when 12 participants are already in the room |
| `user-joined` | Server → Client | Broadcasts the joining socket ID and the current socket-ID list to every room participant; the newcomer uses the list to start peer connections |
| `signal` | Bidirectional | Relays WebRTC SDP offers/answers and ICE candidates to a target socket only when that socket is a current member of the sender's room |
| `chat-message` | Bidirectional | Client sends `(data, sender)`; the server broadcasts `(data, sender, socketId)` to room members, truncating messages to 2,000 characters and names to 60 characters. A third argument (socket ID) sends privately to that room member and is not stored |
| `peer-event` | Bidirectional | Name, mic, camera, hand, filter and reactions |
| `draw`, `draw-clear` | Bidirectional | Whiteboard strokes (up to 2,000 kept per room) and clearing |
| `draw-undo` / `draw-reset` | Client → Server / Server → Client | Removes the sender's last line and resends the board |
| `activity` | Bidirectional | Poll, countdown and tic-tac-toe actions and state |
| `roll-dice` / `dice` | Client → Server / Server → Client | Server rolls and tells everyone |
| `pick` / `picked` | Client → Server / Server → Client | Server picks a random participant |
| `user-left` | Server → Client | Notifies remaining room members when a participant disconnects or leaves; the server removes the empty room |

Room membership and chat history live in backend memory, not MongoDB. Each room retains at most 200 recent messages while occupied, and its history is discarded after the last participant leaves or the server restarts.

Calls use a peer-to-peer mesh: the backend relays signaling only, while each browser negotiates a separate `RTCPeerConnection` with every other participant. The 12-person room cap limits the number of peer connections each browser must maintain.


Every delivered `chat-message` ends with two more arguments: the private recipient (or `null`) and the server time in milliseconds.
