/**
 * Compact month-and-year label for a capture timestamp - "Mar 2024" - the destination preview the
 * prev/next buttons carry (audit U-6).
 *
 * Hand-rolled for the same reason relativeTime is: English-only app, stable strings across ICU
 * versions. UTC on purpose: a capture timestamp is one instant, and reading its month in the
 * machine's local zone would move the label with the zone.
 *
 * @param {string|number|Date|null|undefined} input ISO timestamp, epoch millis, or Date
 * @returns {string} 'Mar 2024', or '' for a missing/unparseable value
 */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export default function monthYear (input) {
  if (input == null) return ''
  const date = input instanceof Date ? input : new Date(input)
  if (Number.isNaN(date.getTime())) return ''
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`
}
