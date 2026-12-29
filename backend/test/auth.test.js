import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import * as users from '../src/controllers/user.controller.js'
import { User } from '../src/models/user.model.js'
import { fakeDb } from './fakeDb.js'

const call = async (handler, { body, token, ip = '1.1.1.1' } = {}) => {
    const res = { code: 200, status(c) { this.code = c; return this }, json(d) { this.body = d; return this } }
    await handler({ body, ip, headers: token ? { authorization: `Bearer ${token}` } : {} }, res)
    return res
}
const PASS = 'corr3ct-horse'
const LEAKED = 'Summer-2026!'
// No network in tests: the breach service "knows" only LEAKED.
globalThis.fetch = async () => ({ ok: true, text: async () => `${createHash('sha1').update(LEAKED).digest('hex').toUpperCase().slice(5)}:42` })

test('query operators never reach the database', async (t) => {
    fakeDb()
    const findOne = t.mock.method(User, 'findOne', () => { throw new Error('queried') })
    assert.equal((await call(users.login, { body: { username: { $ne: null }, password: 'x' } })).code, 400)
    assert.equal((await call(users.addToHistory, { body: { meeting_code: 'r' } })).code, 401)
    assert.equal((await call(users.getUserHistory, { token: '{"$ne":null}' })).code, 401)
    assert.equal(findOne.mock.callCount(), 0)
})

test('weak passwords and bad usernames are refused', async () => {
    fakeDb()
    for (const password of ['short1', 'onlyletters', 'password123', 'asha-2026x', 'a1'.repeat(40)])
        assert.equal((await call(users.register, { body: { name: 'A', username: 'asha', password } })).code, 400, password)
    assert.equal((await call(users.register, { body: { name: 'A', username: 'a b', password: PASS } })).code, 400)
})

test('sessions: hashed, expiring, revocable, and gone after a password change', async () => {
    const db = fakeDb()
    assert.equal((await call(users.register, { body: { name: 'Asha', username: 'asha', password: PASS } })).code, 201)
    assert.equal((await call(users.register, { body: { name: 'B', username: 'ASHA', password: PASS } })).code, 409)
    const signIn = async (password = PASS) => (await call(users.login, { body: { username: 'asha', password } })).body.token

    const first = await signIn(), second = await signIn()
    assert.ok(!JSON.stringify(db.users[0].toObject()).includes(first))
    assert.equal((await call(users.me, { token: first })).body.sessions, 2)

    await call(users.logout, { token: first })
    assert.equal((await call(users.me, { token: first })).code, 401)

    const changed = (await call(users.changePassword, { token: second, body: { password: PASS, newPassword: 'n3w-battery-staple' } })).body.token
    assert.equal((await call(users.me, { token: second })).code, 401)
    assert.equal((await call(users.me, { token: changed })).code, 200)

    db.users[0].sessions[0].expires = new Date(0)
    assert.equal((await call(users.me, { token: changed })).code, 401)
})

test('deleting needs the password and removes history; guessing gets locked out', async () => {
    const db = fakeDb()
    await call(users.register, { body: { name: 'R', username: 'ravi', password: PASS }, ip: '2.2.2.2' })
    const { token } = (await call(users.login, { body: { username: 'ravi', password: PASS }, ip: '2.2.2.2' })).body
    await call(users.addToHistory, { token, body: { meeting_code: 'abc' } })
    assert.equal((await call(users.deleteAccount, { token, body: { password: 'wrong-1234' }, ip: '2.2.2.2' })).code, 401)
    await call(users.deleteAccount, { token, body: { password: PASS }, ip: '2.2.2.2' })
    assert.deepEqual([db.users.length, db.meetings.length], [0, 0])

    const guess = () => call(users.login, { body: { username: 'ravi', password: 'guess-123' }, ip: '3.3.3.3' })
    for (let i = 0; i < 5; i++) assert.equal((await guess()).code, 401)
    assert.equal((await guess()).code, 429)
})

test('breached passwords are refused; a recovery code resets a password once', async () => {
    fakeDb()
    const ip = '4.4.4.4'
    const sign = (password) => call(users.register, { body: { name: 'M', username: 'meera', password }, ip })
    assert.equal((await sign(LEAKED)).code, 400)
    const { recoveryCode } = (await sign(PASS)).body
    const old = (await call(users.login, { body: { username: 'meera', password: PASS }, ip })).body.token
    const reset = (code, newPassword = 'n3w-battery-staple') => call(users.resetPassword, { body: { username: 'meera', recoveryCode: code, newPassword }, ip })
    assert.equal((await reset('nope')).code, 401)
    assert.equal((await reset(recoveryCode, LEAKED)).code, 400)
    const done = await reset(recoveryCode.toUpperCase())
    assert.equal(done.code, 200)
    assert.notEqual(done.body.recoveryCode, recoveryCode)
    assert.equal((await call(users.me, { token: old })).code, 401)
    assert.equal((await reset(recoveryCode)).code, 401)
})

test('rejoining a room does not duplicate it in history', async () => {
    const db = fakeDb()
    const ip = '5.5.5.5'
    await call(users.register, { body: { name: 'H', username: 'hari', password: PASS }, ip })
    const { token } = (await call(users.login, { body: { username: 'hari', password: PASS }, ip })).body
    for (const meeting_code of ['abc', 'xyz', 'abc']) await call(users.addToHistory, { token, body: { meeting_code } })
    assert.deepEqual(db.meetings.map((m) => m.meetingCode), ['abc', 'xyz'])
})

test('login ignores the case of the username', async () => {
    fakeDb()
    const ip = '6.6.6.6'
    await call(users.register, { body: { name: 'P', username: 'Priya', password: PASS }, ip })
    assert.equal((await call(users.login, { body: { username: 'priya', password: PASS }, ip })).code, 200)
})

test('the new password must differ from the current one', async () => {
    fakeDb()
    const ip = '7.7.7.7'
    await call(users.register, { body: { name: 'S', username: 'sana', password: PASS }, ip })
    const { token } = (await call(users.login, { body: { username: 'sana', password: PASS }, ip })).body
    assert.equal((await call(users.changePassword, { token, body: { password: PASS, newPassword: PASS }, ip })).code, 400)
})
