# MyTime

## Overview
MyTime is a browser video calling app: rooms of up to 12 people with video, audio, screen share and chat, plus optional accounts that save room history.

## Project Structure
- `frontend/` - Vite, React, TypeScript landing page and call screen (`#/call`)
- `backend/` - Express and Socket.IO signaling and account service

## Frontend Setup
- Navigate to `frontend/` and run `npm install`
- Start the backend first; the dev server proxies `/api` and `/socket.io` to port `8000`
- To use a backend hosted elsewhere, build with `VITE_API_URL=https://your-backend`
- Start the dev server with `npm run dev` (`http://localhost:5630`)
- Run `npm run build` for a strict type check and production build
- Run `npm run lint` for oxlint

## Backend Setup
Set `MONGODB_URI` in the backend process environment to enable database persistence. Without it, calls still work but register, login and history return `503`.
- Run `npm test` for the backend tests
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
- `room-full` - Refuse a 13th participant

## Environment Variables
- `PORT` - Backend HTTP and Socket.IO port (default `8000`)
- `MONGODB_URI` - Optional MongoDB connection string

## Health Check
- `GET /api/v1/health` - Returns `{ status: "ok", app: "MyTime" }`
- `GET /home` - Returns MyTime server status

## Notes
- Anyone with a room code can join as a guest.
- Only a public STUN server is configured; strict networks need a TURN server.
- Camera and microphone need HTTPS or `localhost`.
- Socket.IO uses WebSocket with polling fallback.
- Reconnection is enabled for active MyTime calls.
