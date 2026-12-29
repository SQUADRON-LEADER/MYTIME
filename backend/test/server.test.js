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

test('whiteboard rejects bad strokes, replays good ones, and clears', async () => {
    const a = await client()
    a.emit('join-call', 'wb'); await wait(100)
    const good = { color: '#e3432f', points: [0, 0, 1, 1] }
    for (const bad of [null, { ...good, color: 'red' }, { ...good, points: [0] }, { ...good, points: [0, 2] }, { ...good, points: Array(202).fill(0) }]) a.emit('draw', bad)
    a.emit('draw', { ...good, extra: 1 }); await wait(200)
    const late = async () => {
        const s = await client(), got = []
        s.on('draw-reset', (all) => got.push(...all))
        s.emit('join-call', 'wb'); await wait(200)
        return got
    }
    assert.deepEqual(await late(), [good])
    a.emit('draw-clear'); await wait(100)
    assert.deepEqual(await late(), [])
})

test('dice: everyone gets the same value from 1 to 6', async () => {
    const a = await client(), b = await client(), got = []
    for (const s of [a, b]) { s.on('dice', (_, v) => got.push(v)); s.emit('join-call', 'dice') }
    await wait(100); a.emit('roll-dice', 99); await wait(200)
    assert.equal(got.length, 2)
    assert.equal(got[0], got[1])
    assert.ok(Number.isInteger(got[0]) && got[0] >= 1 && got[0] <= 6)
})

test('activities: poll, game turns, timer, pick and cleanup', async () => {
    const a = await client(), b = await client(), c = await client()
    let state, picked
    a.on('activity', (s) => { state = s }); a.on('picked', (id) => { picked = id })
    for (const s of [a, b, c]) { s.emit('join-call', 'act'); await wait(50) }
    const send = async (s, type, data) => { s.emit('activity', { type, ...data }); await wait(60) }

    await send(a, 'poll-start', { question: 'Lunch?', options: ['Dosa', '', 'Idli'] })
    await send(b, 'poll-vote', { option: 1 })
    await send(b, 'poll-vote', { option: 9 })
    await send(a, 'constructor')
    assert.deepEqual(state.poll, { question: 'Lunch?', options: ['Dosa', 'Idli'], votes: { [b.id]: 1 } })

    await send(a, 'game-start')
    await send(a, 'game-move', { cell: 0 })
    await send(a, 'game-move', { cell: 1 }) // not a's turn
    await send(b, 'game-move', { cell: 0 }) // taken
    await send(b, 'game-move', { cell: 4 })
    await send(c, 'game-move', { cell: 2 }) // a watcher cannot play
    assert.deepEqual(state.game.cells, ['X', '', '', '', 'O', '', '', '', ''])

    await send(a, 'timer-start', { seconds: 99999 })
    assert.equal(state.timer, null)
    await send(a, 'timer-start', { seconds: 60 })
    assert.ok(state.timer.left > 58000 && state.timer.left <= 60000)

    a.emit('pick'); await wait(100)
    assert.ok([a.id, b.id, c.id].includes(picked))

    b.close(); await wait(150)
    assert.deepEqual(state.poll.votes, {})
    assert.deepEqual(state.game.players, [])
})

test('account routes fail closed without a database', async () => {
    const res = await fetch(`${URL}/api/v1/users/login`, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ username: 'x', password: 'anything' }),
    })
    assert.equal(res.status, 503)
    assert.equal((await res.json()).token, undefined)
})

test('undo removes only your own last line', async () => {
    const a = await client(), b = await client()
    let board
    b.on('draw-reset', (s) => { board = s })
    a.emit('join-call', 'undo'); b.emit('join-call', 'undo'); await wait(150)
    const line = (x, id) => ({ color: '#f6ddd6', points: [x, 0, x, 1], id })
    a.emit('draw', line(0.1, 1)); a.emit('draw', line(0.2, 2)); a.emit('draw', line(0.3, 2)); await wait(80)
    b.emit('draw', line(0.4, 3)); await wait(80)
    a.emit('draw-undo'); await wait(150)
    assert.deepEqual(board.map((s) => s.points[0]), [0.1, 0.4])
    assert.equal('by' in board[0], false)
})

test('only the three pen widths are relayed', async () => {
    const a = await client(), b = await client()
    const got = []
    b.on('draw', (s) => got.push(s.width))
    a.emit('join-call', 'pen'); b.emit('join-call', 'pen'); await wait(150)
    for (const width of [14, 999, 'big']) a.emit('draw', { color: '#f6ddd6', points: [0, 0, 1, 1], width })
    await wait(150)
    assert.deepEqual(got, [14, undefined, undefined])
})

test('private messages reach only the chosen person', async () => {
    const a = await client(), b = await client(), c = await client()
    let offered = false
    a.on('private-ok', () => { offered = true })
    for (const s of [a, b, c]) s.emit('join-call', 'dm')
    await wait(150)
    assert.equal(offered, true)
    a.emit('chat-message', 'psst', 'a', b.id)
    a.emit('chat-message', 'lost', 'a', 'not-in-the-room')
    await wait(150)
    const late = await client(); late.emit('join-call', 'dm'); await wait(150)
    assert.deepEqual([a.chat, b.chat, c.chat, late.chat], [['psst'], ['psst'], [], []])
})

test('a flood of chat messages is cut off and the sender is told', async () => {
    const a = await client(), b = await client()
    let told = 0
    a.on('slow-down', () => told++)
    a.emit('join-call', 'flood'); b.emit('join-call', 'flood'); await wait(150)
    for (let i = 0; i < 15; i++) a.emit('chat-message', `m${i}`, 'a')
    await wait(200)
    assert.deepEqual([b.chat.length, told], [10, 5])
})

test('an oversized packet closes the connection', async () => {
    const a = await client()
    const closed = new Promise((r) => a.on('disconnect', r))
    a.emit('signal', 'x', 'y'.repeat(100_000))
    await closed
})

test('a poll with two identical options is refused', async () => {
    const a = await client()
    let state
    a.on('activity', (s) => { state = s })
    a.emit('join-call', 'dupe'); await wait(100)
    a.emit('activity', { type: 'poll-start', question: 'Q', options: ['Yes', 'Yes '] }); await wait(100)
    assert.equal(state.poll, null)
})
