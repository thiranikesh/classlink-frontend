import { formatTime } from './format'

/** Finds the message for a backend error code, in the user's language. Some name the class that is in the way. */
export function errorMessage(error, t) {
  const { day, start, end, ...details } = error?.details ?? {}
  return t([`errors.${error?.code}`, 'errors.UNEXPECTED_ERROR'], {
    ...details,
    day: day ? t(`days.${day}`) : '',
    start: formatTime(start),
    end: formatTime(end),
  })
}

/** Shows backend errors next to their fields when possible, or at the top of the form. */
export function showFormError(error, { setErrors, setStatus }, t) {
  if (error.fields?.length) {
    setErrors(Object.fromEntries(error.fields.map(({ field }) => [field, 'validation.invalid'])))
  }
  setStatus(errorMessage(error, t))
}
