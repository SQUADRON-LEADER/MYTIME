# Umbra

## Overview
Umbra is a one-page landing site for fictional dark-sky field residencies. The five reserves are real; the guests, quotes, prices, and departures are fictional.

The existing MyTime Express and Socket.IO service remains in `backend/` as a separate project and is not used by the Umbra frontend.

## Project Structure
- `frontend/` - Vite, React, TypeScript, and raw WebGL2 landing site
- `backend/` - Existing Express and Socket.IO service

## Frontend Setup
- Navigate to `frontend/` and run `npm install`
- Start the dev server with `npm run dev` (`http://localhost:5630`)
- Run `npm run build` for a strict type check and production build
- Run `npm run lint` for oxlint

## Backend Setup
Set `MONGODB_URI` in the backend process environment to enable database persistence. Without it, the backend runs in guest mode.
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
- `MONGODB_URI` - Optional MongoDB connection string

## Health Check
- `GET /api/v1/health` - Returns `{ status: "ok", app: "MyTime" }`
- `GET /home` - Returns MyTime server status

## Notes
- Guest mode activates automatically if `MONGODB_URI` is unset.
- Socket.IO uses WebSocket with polling fallback.
- Reconnection is enabled for active MyTime calls.
