# Privacy

[Back to README](../README.md)

This describes what the code in this repository does.

## Calls

- Video and audio travel directly between browsers (WebRTC), or through a TURN server if the site owner configured one. The app does not record them.
- A public Google STUN server is used to find a route, so it sees your IP address. People in your call can see it too.
- Chat, the whiteboard and activities pass through the backend and are held in memory. They are discarded when the last person leaves. Private messages are not stored.
- Snapshots, saved chats and saved drawings are files created on your own device.

## Accounts (optional)

- Stored: your name, username, a bcrypt hash of your password, hashes of your sign-in tokens and recovery code, and the codes and dates of rooms you joined.
- Password checks send only the first five characters of a SHA-1 hash to Have I Been Pwned.
- **Delete my account** under Security removes the account and its room history.

## Your browser

- Your display name and, if you sign in, your session token are kept in browser storage.

## Logs and hosting

- The backend logs the method and path of each request and keeps IP addresses in memory to limit repeated attempts.
- The site is hosted on Vercel and the backend on Render, which keep their own logs.
