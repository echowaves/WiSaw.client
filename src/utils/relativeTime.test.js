import { describe, expect, it } from 'vitest'

import relativeTime from './relativeTime'

// A fixed reference keeps every assertion deterministic: 2026-01-31T12:00:00Z.
const NOW = Date.UTC(2026, 0, 31, 12, 0, 0)
const ago = (seconds) => new Date(NOW - seconds * 1000).toISOString()

describe('relativeTime', () => {
  it('reads anything under a minute — and the future — as "just now"', () => {
    expect(relativeTime(ago(0), NOW)).toBe('just now')
    expect(relativeTime(ago(30), NOW)).toBe('just now')
    expect(relativeTime(ago(59), NOW)).toBe('just now')
    expect(relativeTime(ago(-120), NOW)).toBe('just now') // clock skew / future
  })

  it('names minutes, hours and days with the right plural', () => {
    expect(relativeTime(ago(60), NOW)).toBe('1 minute ago')
    expect(relativeTime(ago(5 * 60), NOW)).toBe('5 minutes ago')
    expect(relativeTime(ago(59 * 60 + 30), NOW)).toBe('59 minutes ago')
    expect(relativeTime(ago(60 * 60), NOW)).toBe('1 hour ago')
    expect(relativeTime(ago(3 * 60 * 60), NOW)).toBe('3 hours ago')
    expect(relativeTime(ago(24 * 60 * 60), NOW)).toBe('1 day ago')
    expect(relativeTime(ago(6 * 24 * 60 * 60), NOW)).toBe('6 days ago')
  })

  it('rolls over to weeks, months and years', () => {
    expect(relativeTime(ago(7 * 24 * 60 * 60), NOW)).toBe('1 week ago')
    expect(relativeTime(ago(14 * 24 * 60 * 60), NOW)).toBe('2 weeks ago')
    expect(relativeTime(ago(30 * 24 * 60 * 60), NOW)).toBe('1 month ago')
    expect(relativeTime(ago(90 * 24 * 60 * 60), NOW)).toBe('3 months ago')
    expect(relativeTime(ago(365 * 24 * 60 * 60), NOW)).toBe('1 year ago')
    expect(relativeTime(ago(2 * 365 * 24 * 60 * 60), NOW)).toBe('2 years ago')
  })

  it('accepts a Date and epoch millis as well as an ISO string', () => {
    expect(relativeTime(new Date(NOW - 3600 * 1000), NOW)).toBe('1 hour ago')
    expect(relativeTime(NOW - 3600 * 1000, NOW)).toBe('1 hour ago')
  })

  it('returns an empty string for a missing or unparseable date', () => {
    expect(relativeTime('', NOW)).toBe('')
    expect(relativeTime(undefined, NOW)).toBe('')
    expect(relativeTime(null, NOW)).toBe('')
    expect(relativeTime('not a date', NOW)).toBe('')
  })
})
