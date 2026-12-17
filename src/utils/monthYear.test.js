import { describe, expect, it } from 'vitest'

import monthYear from './monthYear'

describe('monthYear', () => {
  it('labels an instant with its UTC month and year', () => {
    expect(monthYear('2024-03-15T12:00:00.000Z')).toBe('Mar 2024')
    expect(monthYear('2026-01-01T00:00:00.000Z')).toBe('Jan 2026')
    expect(monthYear('2026-12-31T23:59:59.000Z')).toBe('Dec 2026')
  })

  it('reads the month in UTC, not the runner zone', () => {
    // 00:30Z on Oct 1 is still Sep 30 in the Americas - the label must not move with the machine.
    expect(monthYear('2026-10-01T00:30:00.000Z')).toBe('Oct 2026')
  })

  it('accepts a Date and epoch millis as well as an ISO string', () => {
    expect(monthYear(new Date('2024-03-15T12:00:00.000Z'))).toBe('Mar 2024')
    expect(monthYear(Date.UTC(2024, 2, 15))).toBe('Mar 2024')
  })

  it('returns an empty string for a missing or unparseable value', () => {
    expect(monthYear('')).toBe('')
    expect(monthYear(null)).toBe('')
    expect(monthYear(undefined)).toBe('')
    expect(monthYear('not a date')).toBe('')
  })
})
