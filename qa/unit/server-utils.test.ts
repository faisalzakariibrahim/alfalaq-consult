// Unit tests for the IP key and text cleaning helpers.
// Run: node --conditions=react-server --test qa/unit/
import assert from 'node:assert/strict'
import { test } from 'node:test'

import { clientRateLimitKey, rateLimitKey } from '../../lib/server/client-ip.ts'
import { cleanLine, cleanMultiline, isWellFormed } from '../../lib/server/sanitize.ts'

const h = (o: Record<string, string>) => new Headers(o)

test('IPv4 is kept, ports and junk are handled', () => {
  assert.equal(rateLimitKey('203.0.113.7'), '203.0.113.7')
  assert.equal(rateLimitKey(' 203.0.113.7:51234 '), '203.0.113.7')
  assert.equal(rateLimitKey('999.1.1.1'), null)
  assert.equal(rateLimitKey('unknown'), null)
  assert.equal(rateLimitKey(''), null)
  assert.equal(rateLimitKey(null), null)
})

test('IPv6 is keyed by its /64', () => {
  const a = rateLimitKey('2001:db8:1:2::1')
  assert.equal(a, '2001:db8:1:2::/64')
  assert.equal(rateLimitKey('2001:0db8:0001:0002:ffff:ffff:ffff:ffff'), a)
  assert.equal(rateLimitKey('[2001:db8:1:2::abcd]:443'), a)
  assert.equal(rateLimitKey('2001:db8:1:2::1%eth0'), a)
  assert.notEqual(rateLimitKey('2001:db8:1:3::1'), a)
  assert.equal(rateLimitKey('::1'), '0:0:0:0::/64')
  assert.equal(rateLimitKey('2001:db8::1::2'), null)
})

test('IPv4-mapped IPv6 becomes IPv4', () => {
  assert.equal(rateLimitKey('::ffff:198.51.100.7'), '198.51.100.7')
  assert.equal(rateLimitKey('::ffff:c633:6407'), '198.51.100.7')
})

test('On Vercel only x-real-ip (ipAddress) counts', () => {
  const env = { VERCEL: '1', NODE_ENV: 'production' }
  assert.equal(clientRateLimitKey(h({ 'x-real-ip': '203.0.113.9', 'x-forwarded-for': '1.2.3.4' }), env), '203.0.113.9')
  assert.equal(clientRateLimitKey(h({ 'x-forwarded-for': '1.2.3.4' }), env), null)
})

test('Off Vercel in production, headers are ignored unless TRUST_PROXY_HEADERS=1', () => {
  const headers = h({ 'x-forwarded-for': '1.2.3.4, 203.0.113.9', 'x-real-ip': '5.6.7.8' })
  assert.equal(clientRateLimitKey(headers, { NODE_ENV: 'production' }), null)
  assert.equal(clientRateLimitKey(headers, { NODE_ENV: 'production', TRUST_PROXY_HEADERS: '1' }), '203.0.113.9')
  assert.equal(clientRateLimitKey(h({ 'x-real-ip': '5.6.7.8' }), { NODE_ENV: 'production', TRUST_PROXY_HEADERS: '1' }), '5.6.7.8')
  assert.equal(clientRateLimitKey(h({ 'x-forwarded-for': ',' }), { NODE_ENV: 'production', TRUST_PROXY_HEADERS: '1' }), null)
})

test('In development headers are trusted and a missing IP falls back to one local bucket', () => {
  assert.equal(clientRateLimitKey(h({ 'x-forwarded-for': '203.0.113.9' }), { NODE_ENV: 'development' }), '203.0.113.9')
  assert.equal(clientRateLimitKey(h({}), { NODE_ENV: 'development' }), 'dev-local')
})

test('Lone surrogates are detected', () => {
  assert.equal(isWellFormed('ok 😀'), true)
  assert.equal(isWellFormed('a\uD800'), false)
  assert.equal(isWellFormed('\uDC00b'), false)
})

test('One-line fields lose bidi, zero-width, C0 and C1 characters', () => {
  assert.equal(cleanLine('‮evil‬ ​Name\u0085\u009B\u0007'), 'evil Name')
  assert.equal(cleanLine('a\tb\r\nc d'), 'a b c d')
  assert.equal(cleanLine('​‌﻿'), '')
  assert.equal(cleanLine('⁦x⁩؜­'), 'x')
})

test('Details keep newlines and lose the rest', () => {
  assert.equal(cleanMultiline('line1\r\nline2\rline3 line4'), 'line1\nline2\nline3\nline4')
  assert.equal(cleanMultiline('a\tb‮‍c\u0000\u009F'), 'a bc')
  assert.equal(cleanMultiline('keep\n\nparagraphs'), 'keep\n\nparagraphs')
})
