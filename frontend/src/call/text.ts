// Small text helpers, kept free of React so they can be tested with node.

// Splits a message into plain text (even positions) and http(s) addresses (odd positions).
// A full stop or bracket right after an address belongs to the sentence, not the link.
export const linkParts = (text: string) => text.split(/(https?:\/\/[^\s<>"]*[^\s<>".,;:!?)\]'])/g)
