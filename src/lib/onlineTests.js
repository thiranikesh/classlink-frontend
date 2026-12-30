/** An exam called DRAFT has unpublished marks, but a test called DRAFT was not opened to the class. */
export const testStatus = (test) => (test.state === 'DRAFT' ? 'NOT_OPENED' : test.state)

/** A test can be changed until it closes or the first student starts. */
export const canEditTest = ({ state, started }) => state === 'DRAFT' || (['SCHEDULED', 'OPEN'].includes(state) && !started)

/** Shows 65 seconds as 1:05, and an hour as 1:00:00 */
export function formatCountdown(seconds) {
  const two = (value) => String(value).padStart(2, '0')
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  return hours ? `${hours}:${two(minutes)}:${two(seconds % 60)}` : `${minutes}:${two(seconds % 60)}`
}
