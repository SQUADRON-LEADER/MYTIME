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

| Home page | Lobby |
| :---: | :---: |
| <img src="docs/screenshots/01-home.jpg" alt="Home page"> | <img src="docs/screenshots/03-lobby.jpg" alt="Call lobby"> |

| Video call and chat | Polls and timer |
| :---: | :---: |
| <img src="docs/screenshots/04-call-chat.jpg" alt="Video call with chat"> | <img src="docs/screenshots/05-activities.jpg" alt="Poll and countdown"> |

| Shared whiteboard | Account creation |
| :---: | :---: |
| <img src="docs/screenshots/06-whiteboard.jpg" alt="Whiteboard"> | <img src="docs/screenshots/07-sign-up.jpg" alt="Sign-up form"> |

| Feature overview | Mobile view |
| :---: | :---: |
| <img src="docs/screenshots/02-features.jpg" alt="Feature section"> | <img src="docs/screenshots/08-mobile.jpg" alt="Lobby on a phone"> |

*Sample photographs stand in for camera feeds.*

## Features

### Calling

| Capability | Description |
| --- | --- |
| Video and audio | Peer-to-peer over WebRTC, with microphone and camera controls |
| Guest access | Join with a display name and a room code; no account required |
| Invitations | A single link in the form `#/call/<room-code>` |
| Capacity | Up to 12 participants per room |
| Screen sharing | Share a screen, window or browser tab |
| Layouts | Pin a participant or switch to the 3D stage |
| Fallback | Continues with audio only, or chat only, if devices are unavailable |

### Collaboration

| Capability | Description |
| --- | --- |
| Chat | Live messages, with recent history for late joiners |
| Reactions | Emoji reactions and raise hand |
| Whiteboard | Shared drawing in five ink colours |
| Polls | Up to four options with live results |
| Timer | Countdown of 1, 5 or 10 minutes |
| Games and tools | Tic-tac-toe, dice and random participant selection |
| Camera | Four filters and a snapshot download |

### Accounts (optional)

| Capability | Description |
| --- | --- |
| Room history | Save and rejoin recent rooms |
| Sessions | Optional 30-day sign-in and sign-out on all devices |
| Password management | Change password, or reset it with a one-time recovery code |
| Data control | Clear history or delete the account |

## Usage

1. Select **Start a call** on the home page.
2. Enter a display name and allow camera and microphone access.
3. Select **Join room**, then share the invitation link.
4. Use the toolbar to mute, turn off the camera, share the screen or leave.
5. Open the side panel for chat and activities.

Keyboard shortcuts: `M` mute, `V` camera, `H` raise hand, `Esc` close reactions.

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
