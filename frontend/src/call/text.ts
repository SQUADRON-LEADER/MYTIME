// Small text helpers, kept free of React so they can be tested with node.

// Splits a message into plain text (even positions) and http(s) addresses (odd positions).
export const linkParts = (text: string) => text.split(/(https?:\/\/[^\s<>"]+)/g)
