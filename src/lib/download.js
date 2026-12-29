/** Saves a file that was loaded with Axios. A plain link cannot be used, because it cannot send the login. */
export function saveFile(blob, name) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  // Later, because some phones start reading the file only after the click has ended.
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
