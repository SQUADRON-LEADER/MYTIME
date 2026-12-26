import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { io } from 'socket.io-client'

const URL = 'http://localhost:8765'
let server
const sockets = []
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

before(async () => {
    server = spawn(process.execPath, ['src/app.js'], {
        cwd: fileURLToPath(new global.URL('..', import.meta.url)),
        env: { ...process.env, PORT: '8765', MONGODB_URI: '' },
    })
    for (let i = 0; i < 50; i++) {
        if (await fetch(`${URL}/api/v1/health`).catch(() => null)) return
        await wait(100)
    }
    throw new Error('server did not start')
})
after(() => { sockets.forEach((s) => s.close()); server.kill() })

const client = async () => {
    const s = io(URL, { transports: ['websocket'], forceNew: true })
    s.chat = []; s.full = false
    s.on('chat-message', (d) => s.chat.push(d))
    s.on('room-full', () => { s.full = true })
    sockets.push(s)
    await new Promise((r) => s.on('connect', r))
    return s
}

test('odd room names do not crash the server', async () => {
    const s = await client()
    for (const code of ['constructor', '__proto__', 'toString', { a: 1 }, null]) s.emit('join-call', code)
    await wait(200)
    assert.equal(server.exitCode, null)
})

test('chat history is dropped when the room empties', async () => {
    const a = await client()
    a.emit('join-call', 'r1'); a.emit('chat-message', 'secret', 'a'); await wait(200)
    a.close(); await wait(200)
    const b = await client()
    b.emit('join-call', 'r1'); await wait(200)
    assert.deepEqual(b.chat, [])
})

test('a room holds 12 people', async () => {
    const all = []
    for (let i = 0; i < 13; i++) { const s = await client(); s.emit('join-call', 'big'); all.push(s); await wait(20) }
    await wait(200)
    assert.deepEqual(all.map((s) => s.full), [...Array(12).fill(false), true])
})

test('peer events are sanitised and stay in the room', async () => {
    const a = await client(), b = await client(), c = await client()
    const got = { a: [], b: [], c: [] }
    for (const [k, s] of Object.entries({ a, b, c })) s.on('peer-event', (_, e) => got[k].push(e))
    a.emit('join-call', 'ev'); b.emit('join-call', 'ev'); c.emit('join-call', 'other'); await wait(200)
    a.emit('peer-event', { name: 'x'.repeat(99), mic: false, cam: 'no', reaction: '<img>', extra: 1 })
    a.emit('peer-event', null); await wait(200)
    assert.deepEqual(got, { a: [], b: [{ name: 'x'.repeat(60), mic: false }], c: [] })
})

test('account routes fail closed without a database', async () => {
    const res = await fetch(`${URL}/api/v1/users/login`, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ username: 'x', password: 'anything' }),
    })
    assert.equal(res.status, 503)
    assert.equal((await res.json()).token, undefined)
})
