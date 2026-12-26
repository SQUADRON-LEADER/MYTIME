# MyTime

**Browser-based video calling and collaboration for up to 12 participants.**

[![CI](https://github.com/SQUADRON-LEADER/MYTIME/actions/workflows/ci.yml/badge.svg)](https://github.com/SQUADRON-LEADER/MYTIME/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![Node.js](https://img.shields.io/badge/Node.js-22-339933.svg)
![React](https://img.shields.io/badge/React-19-61dafb.svg)

[Live application](https://mytime-iu.vercel.app/)

## Overview

MyTime is a free video calling application that requires no installation and no account. A participant creates a room, shares a single link, and others join directly from their browsers.

Audio and video are exchanged between browsers using **WebRTC**. The backend coordinates rooms and relays signaling messages; it does not receive or record media. The frontend is built with React, TypeScript and Vite, and the backend with Express, Socket.IO and MongoDB.

## Contents

- [Screenshots](#screenshots)
- [Features](#features)
- [Usage](#usage)
- [Security](#security)
- [Technology](#technology)
- [Quick start](#quick-start)
- [Documentation](#documentation)
- [Contributing](#contributing)
- [License](#license)

## Screenshots

Sample photos stand in for camera feeds in the call screenshots.

### Home page
![MyTime home page with the headline Make time face to face](docs/screenshots/01-home.jpg)

### Scroll story
![Feature section with photos around a short description](docs/screenshots/02-features.jpg)

### Lobby: enter your name and join
![Call lobby with name and room code fields](docs/screenshots/03-lobby.jpg)

### Video call with chat
![Three people in a video call with the chat panel open](docs/screenshots/04-call-chat.jpg)

### Polls and countdown timer
![Activities panel showing a live poll and a countdown](docs/screenshots/05-activities.jpg)

### Shared whiteboard
![Whiteboard shared by everyone in the call](docs/screenshots/06-whiteboard.jpg)

### Create an account
![Sign-up form with a password strength meter](docs/screenshots/07-sign-up.jpg)

### On a phone

<img src="docs/screenshots/08-mobile.jpg" alt="MyTime lobby on a phone screen" width="300">

---

## Features

### Calling
- **Video and audio** sent peer to peer with WebRTC, with microphone and camera toggles.
- **No sign-up needed.** Guests join with a name and a room code.
- **One-link invites** in the form `#/call/<room-code>`. A new room gets an eight-character code.
- **Up to 12 people** per room.
- **Screen sharing** of a screen, window or tab.
- **Pin** any tile to make it large, or switch on the **3D stage** layout.
- **Works without a camera.** It falls back to microphone only, then to chat only.
- **Keyboard shortcuts:** `M` mute, `V` camera, `H` raise hand, `Esc` close reactions.

### Together in the room
- **Live chat**, with earlier messages shown to people who join late.
- **Emoji reactions** and **raise hand**.
- **Whiteboard** that everyone draws on, in five ink colours.
- **Polls** with up to four options and live counts.
- **Countdown timer** of 1, 5 or 10 minutes.
- **Tic-tac-toe**, **dice** and **pick someone** (the server chooses, so it is fair).
- **Camera filters** (noir, warm, soft, vivid) and a **snapshot** button.

### Optional accounts
- Save your recent rooms and rejoin them with one click.
- **Keep me signed in** for 30 days, password strength meter, show/hide and Caps Lock notice.
- **Change password**, **sign out everywhere**, **clear history** and **delete account**.
- **Forgot password** using a one-time recovery code.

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

## Security

- Passwords are hashed with **bcrypt** (cost 12). New ones need at least 8 characters, mixing letters with numbers or symbols.
- Passwords found in known data breaches are refused, using the [Have I Been Pwned](https://haveibeenpwned.com/Passwords) range API. Only 5 characters of a SHA-1 hash leave the server. If the service is unreachable, the check is skipped.
- Session tokens and recovery codes are stored only as SHA-256 hashes. Sessions expire after 1 day (30 with "keep me signed in"), at most 5 per account.
- Tokens travel in the `Authorization` header, never in the URL.
- Sign-in, sign-up and password reset are rate limited. Limits are held in memory and reset when the server restarts.
- Security headers on the API, and a Content Security Policy on the frontend.
- Browsers may call the API only from the origins in `ALLOWED_ORIGINS`.

**Not included:** two-factor authentication and host approval. Anyone who has a room code can join that room, so share links only with people you trust.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite, Lenis, Socket.IO Client, oxlint |
| **Backend** | Node.js (ESM), Express 5, Socket.IO 4, Mongoose 9, bcrypt, dotenv, cors |
| **Media / Signaling** | WebRTC (`RTCPeerConnection`), Socket.IO WebSocket + polling fallback |
| **Deployment** | Vercel (`frontend/vercel.json`), Render (`render.yaml`) |

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md). To report a security problem, follow [SECURITY.md](SECURITY.md).

## License

Released under the [MIT License](LICENSE).
