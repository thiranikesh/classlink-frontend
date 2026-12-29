/** Shows 72.50 as 72.5 */
export const formatMarks = (value) => String(Number(value))

/** A percentage from the server, or a dash when there is none yet. */
export const formatPercent = (value) => (value === null ? '–' : `${Number(value)}%`)

export const percentage = (marks, total) => Math.round((marks * 1000) / total) / 10

/** Marks are typed as text. They may have up to two decimals. */
export function isValidMark(text, total) {
  return /^\d{1,4}(\.\d{1,2})?$/.test(text) && Number(text) <= total
}
