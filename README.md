<p align="center">
  <img src="docs/logo.gif" alt="MyTime logo" width="220">
</p>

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
- [Architecture](#architecture)
- [Quick start](#quick-start)
- [Documentation](#documentation)
- [Contributing](#contributing)
- [License](#license)

## Screenshots

### Home page

<p align="center">
  <img src="docs/screenshots/home-hero.jpg" alt="Home page with the headline Make time face to face">
</p>

| Scroll animation | Photo tunnel |
| :---: | :---: |
| <img src="docs/screenshots/home-black-hole.jpg" alt="Animated black hole filling the screen"> | <img src="docs/screenshots/home-photo-tunnel.jpg" alt="Photographs flying past a short introduction"> |

| How it works | Call types |
| :---: | :---: |
| <img src="docs/screenshots/home-how-it-works.jpg" alt="Numbered steps beside a photograph"> | <img src="docs/screenshots/home-call-types.jpg" alt="List of call types with a photo preview"> |

| Notes carousel | Closing section |
| :---: | :---: |
| <img src="docs/screenshots/home-notes.jpg" alt="Arc of cards with star patterns"> | <img src="docs/screenshots/home-closing.jpg" alt="Eclipse above the words See you face to face"> |

### Lobby and accounts

| Lobby | Account creation |
| :---: | :---: |
| <img src="docs/screenshots/03-lobby.jpg" alt="Call lobby"> | <img src="docs/screenshots/07-sign-up.jpg" alt="Sign-up form"> |

### In a call

| Video and chat | Polls and timer |
| :---: | :---: |
| <img src="docs/screenshots/04-call-chat.jpg" alt="Video call with chat"> | <img src="docs/screenshots/05-activities.jpg" alt="Poll and countdown"> |

| Shared whiteboard | 3D stage |
| :---: | :---: |
| <img src="docs/screenshots/call-whiteboard.jpg" alt="Handwriting on the shared whiteboard"> | <img src="docs/screenshots/call-3d-stage.jpg" alt="Two participants angled in the 3D stage"> |

| Dice roll | Tic-tac-toe |
| :---: | :---: |
| <img src="docs/screenshots/call-dice.jpg" alt="Die shown over the call"> | <img src="docs/screenshots/call-tic-tac-toe.jpg" alt="Finished tic-tac-toe round"> |

| Pick someone | Mobile view |
| :---: | :---: |
| <img src="docs/screenshots/call-pick-someone.jpg" alt="Name cards spinning to choose a participant"> | <img src="docs/screenshots/08-mobile.jpg" alt="Lobby on a phone"> |

*Where video appears, sample photographs stand in for camera feeds.*

## Features

### Calling

| Capability | Description |
| --- | --- |
| Video and audio | Peer-to-peer over WebRTC at up to 720p, with microphone, camera and push-to-talk controls |
| Guest access | Join with a display name and a room code; no account required |
| Invitations | One link in the form `#/call/<room-code>`, copied or sent through the device share menu |
| Capacity | Up to 12 participants per room |
| Screen sharing | Share a screen, window or browser tab |
| Layouts | Pin, full screen, picture in picture or the 3D stage |
| Devices and network | Switch camera or microphone, save data, and see connection quality |
| Fallback | Continues with audio only, or chat only, if devices are unavailable |

### Collaboration

| Capability | Description |
| --- | --- |
| Chat | Timestamps, links, private messages and a downloadable transcript |
| Reactions | Emoji reactions and raise hand |
| Whiteboard | Five ink colours, three pen widths, undo and image export |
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

Keyboard shortcuts: `M` mute, `V` camera, `H` raise hand, `Space` talk while muted, `Esc` close reactions.

## Security

| Area | Measure |
| --- | --- |
| Passwords | bcrypt (cost 12), strength rules and a breached-password check through Have I Been Pwned |
| Sessions | Tokens stored as SHA-256 hashes, expiring after 1 or 30 days, five per account |
| Recovery | One-time recovery codes, stored as hashes |
| Abuse protection | Rate limits on sign-in, sign-up, password reset and in-call events |
| Transport | Token in the `Authorization` header, security headers and a Content Security Policy |
| Origins | Browser requests restricted to `ALLOWED_ORIGINS` |

**Limitations.** There is no two-factor authentication or host approval. Anyone holding a room code can join that room. Rate limits reset when the server restarts, and the breach check is skipped if the service is unreachable.

Report vulnerabilities as described in [SECURITY.md](SECURITY.md).

## Technology

| Layer | Stack |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Lenis, Socket.IO Client |
| Backend | Node.js, Express 5, Socket.IO 4, Mongoose 9, bcrypt |
| Media | WebRTC with Socket.IO signaling |
| Hosting | Vercel (frontend), Render (backend), MongoDB |

## Architecture

```mermaid
flowchart TB
  subgraph Clients["Participants' browsers"]
    A["Browser A<br/>React + WebRTC"]
    B["Browser B<br/>React + WebRTC"]
  end

  subgraph Server["Backend on Render"]
    API["Express REST API<br/>accounts and history"]
    WS["Socket.IO<br/>rooms, signaling, chat, activities"]
  end

  DB[("MongoDB<br/>users and history")]
  HIBP["Have I Been Pwned<br/>password breach check"]
  STUN["Google STUN<br/>connection discovery"]
  CDN["Vercel<br/>static frontend"]

  CDN -->|serves app| Clients
  A <==>|audio and video, peer to peer| B
  A <-->|Socket.IO| WS
  B <-->|Socket.IO| WS
  A -->|HTTPS| API
  API --> DB
  API --> HIBP
  A -.-> STUN
  B -.-> STUN
```

Media travels directly between browsers. The server manages rooms and relays signaling, chat and activities. See the [architecture guide](docs/ARCHITECTURE.md) for details.

## Quick start

Requires Node.js `^20.19.0` or `>=22.12.0`. MongoDB is optional; without it, calls work and accounts are disabled.

```bash
# Terminal 1
cd backend
npm ci
npm run dev

# Terminal 2
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5630`.

## Documentation

| Guide | Contents |
| --- | --- |
| [Call features](docs/FEATURES.md) | What you can do inside a call |
| [Architecture](docs/ARCHITECTURE.md) | Project structure and call lifecycle |
| [API reference](docs/API.md) | HTTP endpoints and Socket.IO events |
| [Development](docs/DEVELOPMENT.md) | Local setup, environment variables and tests |
| [Deployment](docs/DEPLOYMENT.md) | Publishing to Render and Vercel |
| [Troubleshooting](docs/TROUBLESHOOTING.md) | Common problems |
| [Privacy](docs/PRIVACY.md) | What is stored and where |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md). To report a security problem, follow [SECURITY.md](SECURITY.md).

## License

Released under the [MIT License](LICENSE).
