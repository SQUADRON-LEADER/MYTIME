# Development

[Back to README](../README.md)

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

The backend `node:test` suite covers sign-in, sessions, password rules and recovery, account behaviour without MongoDB, room capacity, activities, the whiteboard and chat cleanup.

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


## Environment Variables

### Backend (`backend/`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `PORT` | No | `8000` | HTTP and Socket.IO server port |
| `MONGODB_URI` | No | — | MongoDB connection string; if omitted or unreachable, account registration, login, and saved history are unavailable, but guest calls still work |
| `ALLOWED_ORIGINS` | No | `https://mytime-iu.vercel.app,https://mytime-virid.vercel.app` | Comma-separated sites whose browsers may call the API. Set this when you host the frontend elsewhere |
| `NODE_ENV` | No | `development` | Node environment (`production` in Render) |

For local development, place these variables in `backend/.env`; the backend loads that file relative to `backend/src/app.js`.

### Frontend (`frontend/`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `VITE_API_URL` | No | Empty (same origin) | Backend API and Socket.IO base URL. During local development, Vite proxies `/api` and `/socket.io` to `http://localhost:8000`; set this variable to the deployed backend origin when frontend and backend are hosted separately. |

Set `VITE_API_URL` to the backend origin only, such as `https://mytime-api.example.com`; do not append an API route. The client removes trailing slashes and builds the REST and Socket.IO paths from that origin.

Every `VITE_*` variable is exposed in the browser bundle. Never put `MONGODB_URI`, passwords, API secrets, or other credentials in frontend variables; configure secrets only in the backend environment.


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

