import { Server } from "socket.io"

const MAX_PEERS = 12
const MAX_HISTORY = 200
const REACTIONS = ["👍", "❤️", "😂", "👏", "🎉"]

export const connectToSocket = (server) => {
    const io = new Server(server, { cors: { origin: "*" } });

    // Maps, not plain objects: a room called "constructor" must not hit Object.prototype.
    const rooms = new Map() // code -> { peers: Set<socketId>, messages: [] }

    io.on("connection", (socket) => {

        const leave = () => {
            const room = rooms.get(socket.data.room)
            if (!room) return
            room.peers.delete(socket.id)
            for (const id of room.peers) io.to(id).emit("user-left", socket.id)
            if (room.peers.size === 0) rooms.delete(socket.data.room) // drops chat history too
            socket.data.room = undefined
        }

        socket.on("join-call", (code) => {
            if (typeof code !== "string" || !code || code.length > 200) return
            leave()

            const room = rooms.get(code) ?? { peers: new Set(), messages: [] }
            if (room.peers.size >= MAX_PEERS) return socket.emit("room-full")
            rooms.set(code, room)
            room.peers.add(socket.id)
            socket.data.room = code

            for (const id of room.peers) io.to(id).emit("user-joined", socket.id, [...room.peers])
            for (const m of room.messages) socket.emit("chat-message", m.data, m.sender, m.from)
        })

        socket.on("signal", (toId, message) => {
            if (rooms.get(socket.data.room)?.peers.has(toId)) io.to(toId).emit("signal", socket.id, message)
        })

        socket.on("chat-message", (data, sender) => {
            const room = rooms.get(socket.data.room)
            if (!room || typeof data !== "string" || typeof sender !== "string" || !data) return

            const m = { data: data.slice(0, 2000), sender: sender.slice(0, 60), from: socket.id }
            room.messages.push(m)
            if (room.messages.length > MAX_HISTORY) room.messages.shift()
            for (const id of room.peers) io.to(id).emit("chat-message", m.data, m.sender, m.from)
        })

        // Name, mic/camera/hand state and reactions. Relayed only, never stored.
        socket.on("peer-event", (event) => {
            const room = rooms.get(socket.data.room)
            if (!room || !event || typeof event !== "object") return

            const out = {}
            if (typeof event.name === "string") out.name = event.name.slice(0, 60)
            for (const key of ["mic", "cam", "hand"]) if (typeof event[key] === "boolean") out[key] = event[key]
            if (REACTIONS.includes(event.reaction)) out.reaction = event.reaction
            for (const id of room.peers) if (id !== socket.id) io.to(id).emit("peer-event", socket.id, out)
        })

        socket.on("disconnect", leave)
    })

    return io;
}
