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
- Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI` to your MongoDB connection string.
- Replace `USERNAME`, `PASSWORD`, and the cluster host with your MongoDB database credentials and cluster details. URL-encode special characters in the username or password.
- The backend loads `backend/.env` automatically, regardless of the directory used to launch it.
- Without `MONGODB_URI`, calls can still be joined as a guest, but account and history endpoints return `503`.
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
- `MONGODB_URI` - MongoDB connection string from `backend/.env`

## Deployment
The frontend and backend deploy as separate services. The frontend calls the backend for profile registration and video-call signaling.

### Render Backend
- Create a Blueprint from this repository using `render.yaml`.
- Set `MONGODB_URI` as a secret environment variable in Render. Do not commit credentials.
- Render assigns `PORT` automatically. Verify the deployment at `/api/v1/health`.
- Ensure MongoDB Atlas network access allows the Render service to connect.

### Vercel Frontend
- Import this repository and set the project root directory to `frontend`.
- `frontend/vercel.json` configures the Vite install, build, and output directory.
- Set `VITE_API_URL` to `https://mytime-hc8c.onrender.com` for Production and Preview in Vercel.
- The profile form posts to `/api/v1/users/register`; the call screen uses the same API base and Socket.IO endpoint. Local development defaults to `http://localhost:8000`.

## Health Check
- `GET /api/v1/health` - Returns service status and `database: "connected"` or `"disconnected"`
- `GET /home` - Returns MyTime server status

## Notes
- Anyone with a room code can join as a guest.
- Only a public STUN server is configured; strict networks need a TURN server.
- Camera and microphone need HTTPS or `localhost`.
- Check `GET /api/v1/health` to confirm MongoDB connection status.
- Socket.IO uses WebSocket with polling fallback.
- Reconnection is enabled for active MyTime calls.

## Quick Verification
- Confirm `GET /api/v1/health` returns HTTP 200 before testing calls.
- Verify `VITE_API_URL` matches your deployed backend origin.
- Test camera and microphone permissions in two separate browser tabs.
- Use the room chat drawer to verify Socket.IO `chat-message` delivery.
- Check `user-joined` and `user-left` events in the browser console.
- Ensure WebRTC ICE candidates exchange when joining the same room code.
- Confirm guest mode works even when `MONGODB_URI` is not set.
- Keep `PORT` configured on the backend host (defaults to `8000` locally).
- Use HTTPS in production so `navigator.mediaDevices` is available.
- Reloading the room page rejoins the Socket.IO channel cleanly.
- Screen sharing tracks replace the outgoing video stream while active.
- Ending a call stops local media tracks and closes peer connections.
- Review `frontend/vercel.json` and `render.yaml` before deploying updates.
