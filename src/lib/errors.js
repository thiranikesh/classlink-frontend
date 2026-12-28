/** Finds the message for a backend error code, in the user's language. */
export function errorMessage(error, t) {
  return t([`errors.${error?.code}`, 'errors.UNEXPECTED_ERROR'])
}

/** Shows backend errors next to their fields when possible, or at the top of the form. */
export function showFormError(error, { setErrors, setStatus }, t) {
  if (error.fields?.length) {
    setErrors(Object.fromEntries(error.fields.map(({ field }) => [field, 'validation.invalid'])))
  }
  setStatus(errorMessage(error, t))
}
