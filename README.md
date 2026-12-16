# MyTime

Set `MONGODB_URI` in the backend process environment to enable database persistence. Without it, the backend runs in guest mode.
## Overview
MyTime is a real-time video calling and room collaboration application.
It connects a React frontend with an Express and Socket.IO backend.

## Features
- Peer-to-peer WebRTC video and audio rooms
- Instant room link generation
- Real-time in-call text chat
- Screen sharing support during active sessions
- User authentication with guest mode fallback
- Call history tracking per user

## Project Structure
- `frontend/` - React client application
- `backend/` - Express and Socket.IO server

## Backend Setup
- Navigate to `backend/` and run `npm install`
- Start the server with `npm start` (default port `8000`)

## Frontend Setup
- Navigate to `frontend/` and run `npm install`
- Start the client with `npm start` (default port `3000`)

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
- `REACT_APP_API_URL` - Frontend backend base URL (default `http://localhost:8000`)

## Frontend Routes
- `/` - MyTime landing page
- `/auth` - Sign in and registration
- `/home` - Room launcher and diagnostics
- `/history` - Saved call history
- `/:url` - Active WebRTC video room

## Health Check
- `GET /api/v1/health` - Returns `{ status: "ok", app: "MyTime" }`
- `GET /home` - Returns MyTime server status

## Notes
- Guest mode activates automatically if `MONGODB_URI` is unset.
- Socket.IO uses WebSocket with polling fallback.
- Reconnection is enabled for active MyTime calls.
