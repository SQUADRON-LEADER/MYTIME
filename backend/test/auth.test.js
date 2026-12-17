import { test } from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import { User } from '../src/models/user.model.js'
import { login, addToHistory, getUserHistory } from '../src/controllers/user.controller.js'

test('query operators never reach the database', async (t) => {
    Object.defineProperty(mongoose.connection, 'readyState', { get: () => 1 })
    const findOne = t.mock.method(User, 'findOne', () => { throw new Error('queried') })
    const call = async (handler, req) => {
        const res = { status(c) { this.code = c; return this }, json() { return this } }
        await handler(req, res)
        return res.code
    }
    assert.equal(await call(login, { body: { username: { $ne: null }, password: 'x' } }), 400)
    assert.equal(await call(addToHistory, { body: { token: { $regex: '^a' }, meeting_code: 'r' } }), 401)
    assert.equal(await call(getUserHistory, { query: {} }), 401)
    assert.equal(findOne.mock.callCount(), 0)
})
