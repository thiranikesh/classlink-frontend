import axios from 'axios'
import { apiBaseUrl } from '@/lib/address'
import i18n from '@/lib/i18n'
import { tokenStore } from './tokenStore'

const client = axios.create({
  baseURL: apiBaseUrl(),
  timeout: 20_000,
  // Only the refresh cookie needs this, and the browser sends that cookie to /auth alone.
  withCredentials: true,
})

let refreshing = null
let onSessionEnd = () => {}

export function setSessionEndHandler(handler) {
  onSessionEnd = handler
}

/** All callers share one refresh, so several failed requests do not each start their own. */
export function refreshSession() {
  refreshing ??= client
    .post('/auth/refresh', null, { noRefresh: true })
    .then(({ data }) => {
      tokenStore.set(data.accessToken)
      return data
    })
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

client.interceptors.request.use((config) => {
  const token = tokenStore.get()
  if (token && !config.noRefresh) {
    config.headers.Authorization = `Bearer ${token}`
  }
  config.headers['Accept-Language'] = i18n.language
  return config
})

client.interceptors.response.use(undefined, async (error) => {
  const { config, response } = error
  if (response?.status === 401 && config && !config.noRefresh && !config.retried) {
    try {
      await refreshSession()
    } catch (refreshError) {
      // A lost connection is not the end of the login. Only a refusal is.
      if (refreshError.status === 401) {
        tokenStore.clear()
        onSessionEnd()
      }
      throw refreshError
    }
    return client({ ...config, retried: true })
  }
  // When a file was asked for, the error arrives as a file too.
  if (response?.data instanceof Blob) response.data = await response.data.text().then(JSON.parse).catch(() => null)
  throw toApiError(error)
})

/** Gives every failure the same shape: status, code, fields and details. */
function toApiError(error) {
  if (error.isApiError) return error
  const apiError = new Error(error.message)
  apiError.isApiError = true
  apiError.status = error.response?.status
  apiError.code = error.response?.data?.code ?? (error.response ? 'UNEXPECTED_ERROR' : 'NO_CONNECTION')
  apiError.fields = error.response?.data?.fields
  apiError.details = error.response?.data?.details
  return apiError
}

export default client
