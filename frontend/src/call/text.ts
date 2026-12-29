// Small text helpers, kept free of React so they can be tested with node.

// Splits a message into plain text (even positions) and http(s) addresses (odd positions).
// A full stop or bracket right after an address belongs to the sentence, not the link.
export const linkParts = (text: string) => text.split(/(https?:\/\/[^\s<>"]*[^\s<>".,;:!?)\]'])/g)

// People paste the whole invite link into the room code box.
export function roomCode(input: string) {
  const code = input.trim().split('#/call/').pop()!.trim()
  try { return decodeURIComponent(code) } catch { return code }
}

// Asks for 720p. The browser gives the closest the camera can do.
export const VIDEO = { width: { ideal: 1280 }, height: { ideal: 720 } }
