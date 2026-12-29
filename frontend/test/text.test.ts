import { test } from 'node:test'
import assert from 'node:assert/strict'
import { linkParts, roomCode } from '../src/call/text.ts'

test('only http and https addresses become links', () => {
  assert.deepEqual(linkParts('see https://a.dev now'), ['see ', 'https://a.dev', ' now'])
  assert.deepEqual(linkParts('javascript:alert(1)'), ['javascript:alert(1)'])
})

test('trailing punctuation stays outside the link', () => {
  assert.deepEqual(linkParts('(https://a.dev/x).'), ['(', 'https://a.dev/x', ').'])
})

test('an invite link is reduced to its room code', () => {
  assert.equal(roomCode(' https://mytime-iu.vercel.app/#/call/ab%20c '), 'ab c')
  assert.equal(roomCode('plain'), 'plain')
  assert.equal(roomCode('100%'), '100%')
})
