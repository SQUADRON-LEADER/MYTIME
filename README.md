# MyTime

MyTime is a real-time peer-to-peer video calling and room collaboration application. It pairs a **React + TypeScript + Vite** frontend with an **Express + Socket.IO + MongoDB** backend for signaling, user accounts, and session history.

## Product Preview

![MyTime landing page](frontend/public/img/mytime-home.png)

The landing page introduces the product and leads into the call lobby. The call experience is available at `#/call`; a room link uses `#/call/<room-code>` so guests can join the same active room without creating an account.

---

## Features

- **Peer-to-Peer WebRTC Video & Audio**: Direct browser-to-browser media streams with camera and microphone toggles.
- **Instant Guest Rooms**: Join or start a room using any room code without requiring an account.
- **Room Links**: A new room receives an eight-character code, stored in the URL fragment as `#/call/<code>`; copy the invite link to let others join the same room.
- **Participant Names**: Joining the lobby requires a display name of up to 60 characters; an account is optional and is not used as the in-call identity.
- **Real-Time Room Chat**: Live messaging over Socket.IO with message history synced to newly joined participants.
- **Screen Sharing**: Share your screen directly inside an active call.
- **Optional Accounts & History**: Register and sign in to save recent room activity in MongoDB; calls remain available without an account or database connection.
- **Health Monitoring**: Built-in `/api/v1/health` endpoint reporting service and database connection status.

---

## Using MyTime

1. **Start a room**: Choose **Start a call** from the landing page. The lobby creates an eight-character room code when no code is present in the URL.
2. **Join an existing room**: Open an invite URL ending in `#/call/<room-code>`, or enter the room code in the lobby.
3. **Choose your display name**: Enter the name other participants should see before joining. Names are limited to 60 characters.
4. **Allow browser media access**: The browser requests camera and microphone permission when you join. Camera and microphone access require HTTPS or `localhost`.
5. **Join without a camera**: If camera access fails, MyTime tries microphone-only access. If that also fails, you can still enter the room and use chat.
6. **Invite others**: Copy the invite link from the waiting-room prompt or the in-call toolbar, then share it with the people you want to join.
7. **Keep room size in mind**: A room supports up to 12 participants, including you. Further join attempts are rejected while all places are occupied.
8. **Mute or unmute**: Use the microphone control to disable or re-enable your local audio track. The control is unavailable if no microphone track was acquired.
9. **Turn your camera off or on**: Use the camera control to stop sending or resume sending your local video track. This does not remove you from the call.
10. **Share your screen**: Choose the screen-sharing control and select a screen, window, or tab in the browser picker. Stop sharing from the same control or end sharing through the browser's indicator.
11. **Use room chat**: Send text messages to everyone currently in the room. Messages are limited to 2,000 characters and are retained only while the room remains active.
12. **Save recent rooms**: Create an account or log in if MongoDB is configured. Accounts are optional and store room activity; they do not control who may enter a room.
13. **Leave the call**: Choose **Leave** to stop your local media tracks and disconnect from the room. Other participants remain connected until they leave.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite, Lenis, Socket.IO Client, oxlint |
| **Backend** | Node.js (ESM), Express 5, Socket.IO 4, Mongoose 9, bcrypt, dotenv, cors |
| **Media / Signaling** | WebRTC (`RTCPeerConnection`), Socket.IO WebSocket + polling fallback |
| **Deployment** | Vercel (`frontend/vercel.json`), Render (`render.yaml`) |

---

## Project Structure

```text
.
├── backend/
│   ├── package.json
│   └── src/
│       ├── app.js                     # Express app, health routes, MongoDB & Socket.IO bootstrap
│       ├── controllers/
│       │   ├── socketManager.js       # Socket.IO room signaling & chat handlers
│       │   └── user.controller.js     # Auth & meeting history handlers
│       ├── models/
│       │   ├── meeting.model.js       # Meeting schema
│       │   └── user.model.js          # User schema
│       └── routes/
│           └── users.routes.js        # /api/v1/users routes
├── frontend/
│   ├── package.json
│   ├── vercel.json                    # Vercel Vite build configuration
│   └── src/
│       ├── App.tsx                    # Root application
│       ├── main.tsx                   # Entry point
│       ├── call/                      # WebRTC call, room UI, API client, and room hook
│       ├── components/                # UI & interactive canvas components
│       ├── lib/                       # Environment, WebGL, Lenis, and utility helpers
│       └── styles/                    # Modular CSS stylesheets
└── render.yaml                        # Render backend Blueprint configuration
```

## Architecture

MyTime keeps the media path separate from the application backend. Browsers exchange audio and video directly through WebRTC. The backend handles room coordination and relays signaling messages, but it does not receive or record the media stream.

```mermaid
flowchart LR
  subgraph Browser[Browser]
    Landing[React landing page]
    CallUI[Call lobby and room UI]
    RoomHook[useRoom WebRTC and Socket.IO]
    ApiClient[REST API client]
    Landing --> CallUI
    CallUI --> RoomHook
    CallUI --> ApiClient
  end

  subgraph Backend[Express and Socket.IO service]
    Routes[User API routes]
    Controllers[Account and history controllers]
    SocketManager[Room and signaling manager]
    RoomState[In-memory room membership and chat]
    Routes --> Controllers
    SocketManager --> RoomState
  end

  Database[(MongoDB)]
  Peer[Other participants' browsers]

  ApiClient -->|HTTP JSON| Routes
  Controllers -->|Mongoose| Database
  RoomHook <-->|Socket.IO events and WebRTC signaling| SocketManager
  RoomHook <-->|Direct WebRTC audio and video| Peer
```

### Frontend Responsibilities

- `src/main.tsx` selects the landing page or call application from the URL hash. Crossing between the landing page and call view reloads the entry point so each starts with a clean screen state.
- `src/App.tsx` composes the editorial landing page and its sections. Shared motion and browser utilities live in `src/lib/`, while section styles are kept in `src/styles/`.
- `src/call/Call.tsx` creates a short room code when no code is supplied, collects a display name, requests camera and microphone permissions, and opens the call room. Permission failures fall back to microphone-only and then to a media-free room.
- `src/call/Room.tsx` presents participant video tiles, media controls, screen sharing, invite-link copying, and room chat. `src/call/useRoom.ts` owns the Socket.IO connection, peer connections, signaling, remote tracks, and chat events.
- `src/call/api.ts` is the REST boundary for accounts and activity history. It uses same-origin requests by default and reads the optional `VITE_API_URL` override for separately hosted services.

### Backend Responsibilities

- `src/app.js` creates the HTTP server, mounts the user API, exposes health endpoints, attaches Socket.IO, and attempts a MongoDB connection without blocking startup.
- `src/routes/users.routes.js` maps the account and activity endpoints to `src/controllers/user.controller.js`. The controller validates inputs, hashes registration passwords with bcrypt, issues login tokens, and persists a user's recent room history.
- `src/controllers/socketManager.js` maintains active room membership and bounded chat history in process memory. It enforces the 12-participant room cap, relays signaling only to sockets in the same room, replays current chat history to a joining participant, and removes empty rooms.
- `src/models/` defines the MongoDB user and meeting-history records. MongoDB is not used for room membership, messages, signaling, or media.

### Call Lifecycle and Data Boundaries

1. A participant opens a room URL and grants media permissions. The client connects to Socket.IO and emits `join-call` with the room code.
2. The server adds the socket to the room, notifies the room members, and sends retained chat messages to the joining socket. A newly joined browser creates one `RTCPeerConnection` per existing participant and sends SDP offers.
3. SDP descriptions and ICE candidates pass through the server's `signal` event. Once peers establish connectivity, their audio/video tracks travel between browsers over WebRTC; the server only assists with negotiation.
4. Chat messages are broadcast to room members and retained in memory only while that room remains active. They are capped at 2,000 characters each and at 200 messages per active room. When the last socket leaves or the process restarts, room chat is discarded.
5. If a participant is logged in, the frontend separately records the room code through the REST API. This activity history is stored in MongoDB and does not determine whether a participant can join a call.

This is a peer-to-peer mesh rather than a media server architecture: each participant maintains a connection to every other participant. The 12-person limit bounds that connection count, but network quality still depends on browser connectivity and available NAT traversal. The current client configures Google's public STUN server and does not configure TURN.

### Operational Boundaries

- The backend can start and serve guest calls while MongoDB is unavailable. Account and history routes return `503` until the database is connected; `/api/v1/health` reports both service and database status.
- Active room state is local to one backend process. It is not durable or shared across multiple backend instances, so horizontally scaled deployments need a shared Socket.IO adapter and an appropriate strategy for room state.
- The room code is an invitation identifier, not an access-control mechanism. There are no host approvals or authenticated room membership checks.
- Socket.IO is configured to accept connections from any origin in the current backend. Production deployments should review origin restrictions and transport security for their deployment topology.

## Build and Validate

The repository has independent frontend and backend packages; run package commands from the corresponding directory.

```bash
# Frontend type-check and production bundle
cd frontend
npm ci
npm run build
npm run lint

# Backend automated tests
cd ../backend
npm ci
npm test
```

`npm run build` runs TypeScript's no-emit check before creating the Vite production bundle in `frontend/dist`. The backend tests use Node's built-in test runner and can be run without a live MongoDB instance for the covered guest and validation behavior.

---

## Getting Started (Local Development)

### Prerequisites

- **Node.js** `^20.19.0` or `>=22.12.0` and **npm** (Vite 8 requires one of these Node.js versions).
- Optional: A **MongoDB** connection string (`MONGODB_URI`) if you want persistent user accounts and call history. Without `MONGODB_URI`, the backend runs in guest mode.

### 1. Start the Backend

```bash
cd backend
npm install
npm run dev
```

- Uses `nodemon src/app.js` for development, or `npm start` for production (`node src/app.js`).
- Runs on `http://localhost:8000` by default (configurable via `PORT`).
- Run backend tests with:

```bash
npm test
```

The backend `node:test` suite covers malformed authentication input, account behavior without MongoDB, room capacity, and cleanup of temporary chat history.

### 2. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

- Starts the Vite dev server at `http://localhost:5630` (the port is strict, so Vite exits rather than choosing another port if it is occupied).
- The `/api` and `/socket.io` development proxies target `http://localhost:8000`; they apply only to `npm run dev`, so production and preview builds must use a reachable backend origin through `VITE_API_URL`.
- Other available scripts:
  - `npm run build` — Runs `tsc --noEmit && vite build`
  - `npm run lint` — Runs `oxlint`
  - `npm run preview` — Previews the production build locally

---

## Environment Variables

### Backend (`backend/`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `PORT` | No | `8000` | HTTP and Socket.IO server port |
| `MONGODB_URI` | No | — | MongoDB connection string; if omitted or unreachable, account registration, login, and saved history are unavailable, but guest calls still work |
| `NODE_ENV` | No | `development` | Node environment (`production` in Render) |

For local development, place these variables in `backend/.env`; the backend loads that file relative to `backend/src/app.js`.

### Frontend (`frontend/`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `VITE_API_URL` | No | Empty (same origin) | Backend API and Socket.IO base URL. During local development, Vite proxies `/api` and `/socket.io` to `http://localhost:8000`; set this variable to the deployed backend origin when frontend and backend are hosted separately. |

Set `VITE_API_URL` to the backend origin only, such as `https://mytime-api.example.com`; do not append an API route. The client removes trailing slashes and builds the REST and Socket.IO paths from that origin.

Every `VITE_*` variable is exposed in the browser bundle. Never put `MONGODB_URI`, passwords, API secrets, or other credentials in frontend variables; configure secrets only in the backend environment.

---

## HTTP API Endpoints

### Health & Status

- `GET /api/v1/health` — Returns service status and `database: "connected"` or `"disconnected"`.
- `GET /home` — Returns MyTime server status.

The HTTP server starts before the MongoDB connection completes. The health route reports the current database state, and a failed connection is retried after 30 seconds; an `ok` service status does not mean account storage is ready.

### Users & Activity (`/api/v1/users`)

- `POST /api/v1/users/register` — Register with non-empty `name`, `username`, and `password` strings (up to 200 characters each); returns `201` on success and `409` when the username is already taken.
- `POST /api/v1/users/login` — Accepts non-empty `username` and `password` strings (up to 200 characters); returns `{ "token": "..." }` on success or `401` for invalid credentials.
- `POST /api/v1/users/add_to_activity` — Accepts `token` and `meeting_code` in JSON; both must be non-empty strings of at most 200 characters. Returns `201` when the room is saved, `400` for a missing room code, and `401` for a missing or invalid token.
- `GET /api/v1/users/get_all_activity?token=...` — Returns the authenticated user's most recent 50 room records as a JSON array, newest first; a missing or invalid token returns `401`.

All four account and history endpoints return `503 Service Unavailable` while MongoDB is disconnected; room signaling and calls continue independently.

Passwords are stored as bcrypt hashes. After login, the frontend keeps the session token in browser `localStorage` under `mytime-token`; it sends the token in the history request body or query string, so production deployments should use HTTPS and treat the token as a credential.

---

## WebSocket Events (Socket.IO)

| Event | Direction | Description |
| --- | --- | --- |
| `join-call` | Client → Server | Joins the room identified by the room code in the invite URL; codes must be non-empty strings of at most 200 characters |
| `room-full` | Server → Client | Rejects the join when 12 participants are already in the room |
| `user-joined` | Server → Client | Broadcasts the joining socket ID and the current socket-ID list to every room participant; the newcomer uses the list to start peer connections |
| `signal` | Bidirectional | Relays WebRTC SDP offers/answers and ICE candidates to a target socket only when that socket is a current member of the sender's room |
| `chat-message` | Bidirectional | Client sends `(data, sender)`; the server broadcasts `(data, sender, socketId)` to room members, truncating messages to 2,000 characters and names to 60 characters |
| `user-left` | Server → Client | Notifies remaining room members when a participant disconnects or leaves; the server removes the empty room |

Room membership and chat history live in backend memory, not MongoDB. Each room retains at most 200 recent messages while occupied, and its history is discarded after the last participant leaves or the server restarts.

Calls use a peer-to-peer mesh: the backend relays signaling only, while each browser negotiates a separate `RTCPeerConnection` with every other participant. The 12-person room cap limits the number of peer connections each browser must maintain.

---

## Deployment

The frontend and backend deploy as separate services.

### Backend on Render

1. Create a Blueprint from this repository using `render.yaml` (`rootDir: backend`, `buildCommand: npm ci`, `startCommand: npm start`, `healthCheckPath: /api/v1/health`).
2. Add `MONGODB_URI` as a secret environment variable in the Render dashboard.
3. Ensure MongoDB Atlas network access allows connections from Render.
4. Verify the deployment at `https://<your-render-service>.onrender.com/api/v1/health`.

Render's health check confirms that the HTTP service responds; inspect the JSON `database` field separately to confirm MongoDB connectivity before testing account features.

### Frontend on Vercel

1. Import this repository in Vercel and set the root directory to `frontend`.
2. `frontend/vercel.json` configures the Vite install (`npm ci`), build (`npm run build`), and output (`dist`).
3. Set `VITE_API_URL` to your deployed backend URL (for example, `https://mytime-hc8c.onrender.com`) for Production and Preview environments.

Vite embeds `VITE_*` values into the frontend bundle at build time; update the appropriate Vercel environment and redeploy after changing the backend URL.

---

## Notes & Troubleshooting

- **Camera & Microphone Permissions**: Browsers require HTTPS or `localhost` to access `navigator.mediaDevices`.
- **Media Fallback**: If camera access fails, the client retries with microphone-only access; if that also fails, it joins without local audio or video, while room chat remains available.
- **Screen Sharing**: Screen capture uses the browser's `getDisplayMedia` picker; the user must select a display, window, or tab, and dismissing the picker simply cancels sharing.
- **NAT / Firewall Traversal**: The client currently uses Google's public `stun:stun.l.google.com:19302` server and has no TURN configuration; restrictive corporate firewalls or symmetric NAT may require adding a TURN service before calls can connect reliably.
- **Guest Calls**: Joining a room requires no account; when `MONGODB_URI` is unset, registration and login are unavailable rather than converted into guest accounts.
- **Room Access**: Rooms have no account-based access control or host approval; anyone with the invite link can join while the room is active, so share links only with intended participants.
