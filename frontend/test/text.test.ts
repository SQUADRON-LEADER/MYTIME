import { test } from 'node:test'
import assert from 'node:assert/strict'
import { linkParts } from '../src/call/text.ts'

test('only http and https addresses become links', () => {
  assert.deepEqual(linkParts('see https://a.dev now'), ['see ', 'https://a.dev', ' now'])
  assert.deepEqual(linkParts('javascript:alert(1)'), ['javascript:alert(1)'])
})
