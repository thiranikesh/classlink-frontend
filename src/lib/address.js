/** The main address, such as example.lk. Institutes are at sipwin.example.lk. */
export const MAIN_HOST = import.meta.env.VITE_MAIN_HOST || 'localhost'

const { protocol, hostname, port } = window.location

/** Gives the institute code when the address belongs to an institute, or null. */
export function instituteCodeFrom(host, mainHost = MAIN_HOST) {
  if (!host.endsWith(`.${mainHost}`)) return null
  const code = host.slice(0, -mainHost.length - 1)
  return /^[a-z][a-z0-9]{2,19}$/.test(code) && code !== 'www' ? code : null
}

/** The institute whose address this page is on, or null on the main address. */
export const ADDRESS_INSTITUTE = instituteCodeFrom(hostname)

/** False on addresses that cannot have institute addresses under them, such as 127.0.0.1. */
export const HAS_INSTITUTE_ADDRESSES = ADDRESS_INSTITUTE !== null || hostname === MAIN_HOST || hostname === `www.${MAIN_HOST}`

export function instituteUrl(code, path) {
  return `${protocol}//${code}.${MAIN_HOST}${port && `:${port}`}${path}`
}

export function apiBaseUrl() {
  if (import.meta.env.VITE_API_BASE_URL) return import.meta.env.VITE_API_BASE_URL
  return import.meta.env.PROD ? '/api/v1' : `${protocol}//${hostname}:8080/api/v1`
}
