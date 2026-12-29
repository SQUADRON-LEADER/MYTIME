import { Server } from "socket.io"
import { limiter } from "../middleware.js"
import { forget, newActivity, runActivity, view } from "./activities.js"

const MAX_PEERS = 12
const MAX_HISTORY = 200
const REACTIONS = ["👍", "❤️", "😂", "👏", "🎉", "📸"]
const FILTERS = ["none", "noir", "warm", "soft", "vivid"]
const INKS = ["#f6ddd6", "#e3432f", "#ffc857", "#5ec8a0", "#6fa8ff"]
const MAX_STROKES = 2000
const ink = ({ by, id, ...stroke }) => stroke // who drew what stays on the server

export const connectToSocket = (server, origins) => {
    const io = new Server(server, { cors: { origin: origins }, maxHttpBufferSize: 64 * 1024 });

    // Maps, not plain objects: a room called "constructor" must not hit Object.prototype.
    const rooms = new Map() // code -> { peers: Set<socketId>, messages: [], strokes: [] }

    // Per socket, so one tab cannot flood a room. Each limit is far above what a person does.
    const limits = { chat: limiter(10, 5000), react: limiter(20, 5000), roll: limiter(5, 5000), draw: limiter(300, 5000), activity: limiter(30, 5000) }

    io.on("connection", (socket) => {
        const flooding = (kind) => {
            if (limits[kind].blocked(socket.id)) return true
            limits[kind].add(socket.id)
            return false
        }

        const leave = () => {
            const room = rooms.get(socket.data.room)
            if (!room) return
            room.peers.delete(socket.id)
            for (const id of room.peers) io.to(id).emit("user-left", socket.id)
            forget(room.activity, socket.id)
            for (const id of room.peers) io.to(id).emit("activity", view(room.activity))
            if (room.peers.size === 0) rooms.delete(socket.data.room) // drops chat history too
            socket.data.room = undefined
        }

        socket.on("join-call", (code) => {
            if (typeof code !== "string" || !code || code.length > 200) return
            leave()

            const room = rooms.get(code) ?? { peers: new Set(), messages: [], strokes: [], activity: newActivity() }
            if (room.peers.size >= MAX_PEERS) return socket.emit("room-full")
            rooms.set(code, room)
            room.peers.add(socket.id)
            socket.data.room = code

            for (const id of room.peers) io.to(id).emit("user-joined", socket.id, [...room.peers])
            // An older server would send a private message to everyone, so the client offers it only after this.
            socket.emit("private-ok")
            socket.emit("activity", view(room.activity))
            if (room.strokes.length) socket.emit("draw-reset", room.strokes.map(ink))
            for (const m of room.messages) socket.emit("chat-message", m.data, m.sender, m.from, null, m.at)
        })

        socket.on("signal", (toId, message) => {
            if (rooms.get(socket.data.room)?.peers.has(toId)) io.to(toId).emit("signal", socket.id, message)
        })

        socket.on("chat-message", (data, sender, to) => {
            const room = rooms.get(socket.data.room)
            if (!room || typeof data !== "string" || typeof sender !== "string" || !data) return
            if (flooding("chat")) return socket.emit("slow-down")

            const m = { data: data.slice(0, 2000), sender: sender.slice(0, 60), from: socket.id, at: Date.now() }
            if (to) {
                // Private: two people only, not kept in history. An unknown target is dropped, never broadcast.
                if (to === socket.id || !room.peers.has(to)) return
                for (const id of [socket.id, to]) io.to(id).emit("chat-message", m.data, m.sender, m.from, to, m.at)
                return
            }
            room.messages.push(m)
            if (room.messages.length > MAX_HISTORY) room.messages.shift()
            for (const id of room.peers) io.to(id).emit("chat-message", m.data, m.sender, m.from, null, m.at)
        })

        // Name, mic/camera/hand state and reactions. Relayed only, never stored.
        socket.on("peer-event", (event) => {
            const room = rooms.get(socket.data.room)
            if (!room || !event || typeof event !== "object") return

            const out = {}
            if (typeof event.name === "string") out.name = event.name.slice(0, 60)
            for (const key of ["mic", "cam", "hand"]) if (typeof event[key] === "boolean") out[key] = event[key]
            if (REACTIONS.includes(event.reaction) && !flooding("react")) out.reaction = event.reaction
            if (FILTERS.includes(event.fx)) out.fx = event.fx
            for (const id of room.peers) if (id !== socket.id) io.to(id).emit("peer-event", socket.id, out)
        })

        // The server rolls, so everyone sees the same number and nobody picks their own.
        socket.on("roll-dice", () => {
            const room = rooms.get(socket.data.room)
            if (!room || flooding("roll")) return
            const value = 1 + Math.floor(Math.random() * 6)
            for (const id of room.peers) io.to(id).emit("dice", socket.id, value)
        })

        // Whiteboard: a stroke is an ink colour and flat x,y pairs from 0 to 1.
        socket.on("draw", (stroke) => {
            const room = rooms.get(socket.data.room)
            const p = stroke?.points
            if (!room || flooding("draw") || !INKS.includes(stroke?.color) || !Array.isArray(p)) return
            if (p.length < 2 || p.length > 200 || p.length % 2 || !p.every((n) => typeof n === "number" && n >= 0 && n <= 1)) return

            const clean = { color: stroke.color, points: p }
            if ([2, 5, 14].includes(stroke.width)) clean.width = stroke.width
            const id = Number.isInteger(stroke.id) ? stroke.id : undefined // one id per drawn line
            room.strokes.push({ ...clean, by: socket.id, id })
            if (room.strokes.length > MAX_STROKES) room.strokes.shift()
            for (const id of room.peers) if (id !== socket.id) io.to(id).emit("draw", clean)
        })

        // Removes the caller's own most recent line, never anyone else's.
        socket.on("draw-undo", () => {
            const room = rooms.get(socket.data.room)
            const last = room?.strokes.findLast((s) => s.by === socket.id && s.id !== undefined)
            if (!last) return
            room.strokes = room.strokes.filter((s) => s.by !== socket.id || s.id !== last.id)
            for (const id of room.peers) io.to(id).emit("draw-reset", room.strokes.map(ink))
        })

        socket.on("draw-clear", () => {
            const room = rooms.get(socket.data.room)
            if (!room) return
            room.strokes = []
            for (const id of room.peers) io.to(id).emit("draw-clear")
        })

        socket.on("activity", (action) => {
            const room = rooms.get(socket.data.room)
            if (!room || flooding("activity") || !runActivity(room.activity, socket.id, action)) return
            for (const id of room.peers) io.to(id).emit("activity", view(room.activity))
        })

        socket.on("pick", () => {
            const room = rooms.get(socket.data.room)
            if (!room || flooding("roll")) return
            const all = [...room.peers]
            const picked = all[Math.floor(Math.random() * all.length)]
            for (const id of all) io.to(id).emit("picked", picked)
        })

        socket.on("disconnect", leave)
    })

    return io;
}
