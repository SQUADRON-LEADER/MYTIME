# Architecture

[Back to README](../README.md)

## Project Structure

```text
.
├── backend/
│   ├── package.json
│   └── src/
│       ├── app.js                     # Express app, health routes, MongoDB & Socket.IO bootstrap
│       ├── middleware.js              # Rate limiter and security headers
│       ├── controllers/
│       │   ├── activities.js          # Polls, timer, tic-tac-toe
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
- `src/routes/users.routes.js` maps the account and activity endpoints to `src/controllers/user.controller.js`. The controller validates inputs, hashes passwords with bcrypt, issues expiring sessions, handles password recovery, and persists a user's recent room history.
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
- Cross-origin browser access is limited to `ALLOWED_ORIGINS`. This does not stop non-browser clients.
