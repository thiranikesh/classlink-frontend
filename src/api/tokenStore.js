// Kept in memory only. A script injected into the page could read localStorage.
let accessToken = null

export const tokenStore = {
  get: () => accessToken,
  set: (token) => {
    accessToken = token
  },
  clear: () => {
    accessToken = null
  },
}
