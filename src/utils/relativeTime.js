/**
 * Human "time ago" for a comment timestamp — "2 hours ago", "3 days ago".
 *
 * Hand-rolled rather than Intl.RelativeTimeFormat: the app is English-only, and exact strings keep
 * the unit tests stable across ICU versions (Intl's output for a given offset drifts between
 * "1 min ago" / "1 minute ago" / "a minute ago" depending on the build).
 *
 * Returns '' for a missing or unparseable value, so the caller renders no line rather than an
 * "Invalid Date". A future timestamp (clock skew) reads as "just now", never "in -3 hours".
 *
 * @param {string|number|Date|null|undefined} input ISO timestamp, epoch millis, or Date
 * @param {number} [now] reference time in epoch millis — injected by the tests
 * @returns {string}
 */
const MONTH_DAYS = 30
const YEAR_DAYS = 365

function count (value, unit) {
  return `${value} ${unit}${value === 1 ? '' : 's'} ago`
}

export default function relativeTime (input, now = Date.now()) {
  if (input == null) return ''
  const then = input instanceof Date ? input.getTime() : new Date(input).getTime()
  if (Number.isNaN(then)) return ''

  const elapsed = Math.floor((now - then) / 1000)
  if (elapsed < 60) return 'just now'

  const minutes = Math.floor(elapsed / 60)
  if (minutes < 60) return count(minutes, 'minute')

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return count(hours, 'hour')

  const days = Math.floor(hours / 24)
  if (days < 7) return count(days, 'day')
  if (days < MONTH_DAYS) return count(Math.floor(days / 7), 'week')
  if (days < YEAR_DAYS) return count(Math.floor(days / MONTH_DAYS), 'month')
  return count(Math.floor(days / YEAR_DAYS), 'year')
}
