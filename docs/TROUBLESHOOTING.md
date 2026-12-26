# Troubleshooting

[Back to README](../README.md)

## Notes & Troubleshooting

- **Camera & Microphone Permissions**: Browsers require HTTPS or `localhost` to access `navigator.mediaDevices`.
- **Media Fallback**: If camera access fails, the client retries with microphone-only access; if that also fails, it joins without local audio or video, while room chat remains available.
- **Screen Sharing**: Screen capture uses the browser's `getDisplayMedia` picker; the user must select a display, window, or tab, and dismissing the picker simply cancels sharing.
- **NAT / Firewall Traversal**: The client currently uses Google's public `stun:stun.l.google.com:19302` server and has no TURN configuration; restrictive corporate firewalls or symmetric NAT may require adding a TURN service before calls can connect reliably.
- **Guest Calls**: Joining a room requires no account; when `MONGODB_URI` is unset, registration and login are unavailable rather than converted into guest accounts.
- **Forgot password**: Use **Forgot password?** in the lobby with your recovery code. Accounts without a code can create one under **Security** while signed in. There is no email reset.
- **Room Access**: Rooms have no account-based access control or host approval; anyone with the invite link can join while the room is active, so share links only with intended participants.

