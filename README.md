# Umbra

## Overview
Umbra is a one-page landing site for fictional dark-sky field residencies. The five reserves are real; the guests, quotes, prices, and departures are fictional.

The MyTime Express and Socket.IO service lives in `backend/`. The frontend uses its registration endpoint when a visitor creates a profile.

## Project Structure
- `frontend/` - Vite, React, TypeScript, and raw WebGL2 landing site
- `backend/` - Existing Express and Socket.IO service

## Frontend Setup
- Navigate to `frontend/` and run `npm install`
- Start the dev server with `npm run dev` (`http://localhost:5630`)
- Run `npm run build` for a strict type check and production build
- Run `npm run lint` for oxlint

## Backend Setup
- Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI` to your MongoDB connection string.
- Replace `USERNAME`, `PASSWORD`, and the cluster host with your MongoDB database credentials and cluster details. URL-encode special characters in the username or password.
- The backend loads `backend/.env` automatically, regardless of the directory used to launch it. Without `MONGODB_URI`, it runs in guest mode.
- Navigate to `backend/` and run `npm install`
- Start the service with `npm start` (default port `8000`)

## API Endpoints
- `POST /api/v1/users/register` - Register a new user
- `POST /api/v1/users/login` - Authenticate user and return token
- `POST /api/v1/users/add_to_activity` - Save a room code to history
- `GET /api/v1/users/get_all_activity` - Fetch user meeting history

## WebSocket Events
- `join-call` - Join a MyTime room by URL
- `user-joined` - Broadcast new participant socket IDs
- `signal` - Relay WebRTC SDP and ICE candidates
- `chat-message` - Broadcast room chat messages
- `user-left` - Notify room when a peer disconnects

## Environment Variables
- `PORT` - Backend HTTP and Socket.IO port (default `8000`)
- `MONGODB_URI` - MongoDB connection string from `backend/.env`

## Deployment
The frontend and backend are separate services. The current Umbra frontend does not call the MyTime API.

### Render Backend
- Create a Blueprint from this repository using `render.yaml`.
- Set `MONGODB_URI` as a secret environment variable in Render. Do not commit credentials.
- Render assigns `PORT` automatically. Verify the deployment at `/api/v1/health`.
- Ensure MongoDB Atlas network access allows the Render service to connect.

### Vercel Frontend
- Import this repository and set the project root directory to `frontend`.
- `frontend/vercel.json` configures the Vite install, build, and output directory.
- Set `VITE_API_URL` to `https://mytime-hc8c.onrender.com` for Production and Preview in Vercel.
- The profile form posts to `/api/v1/users/register`. Local development defaults to `http://localhost:8000`.

## Health Check
- `GET /api/v1/health` - Returns service status and `database: "connected"` or `"disconnected"`
- `GET /home` - Returns MyTime server status

## Notes
- Guest mode activates automatically if `MONGODB_URI` is unset. Check `GET /api/v1/health` to confirm MongoDB connection status.
- Socket.IO uses WebSocket with polling fallback.
- Reconnection is enabled for active MyTime calls.
