import { apiBaseUrl } from '@/lib/address'
import client from './axiosClient'

export const requestApplicationCode = (mobile) =>
  client.post('/institute-applications/codes', { mobile }, { noRefresh: true })
export const applyForInstitute = (values) => client.post('/institute-applications', values, { noRefresh: true })

/** Name and logo for the login page, without a login. */
export const getInstituteProfile = (code) => client.get(`/public/institutes/${encodeURIComponent(code)}`, { noRefresh: true }).then((r) => r.data)
export const publicLogoUrl = (code) => `${apiBaseUrl()}/public/institutes/${encodeURIComponent(code)}/logo`

export const getSettings = () => client.get('/settings').then((r) => r.data)
export const updateSettings = (values) => client.put('/settings', values).then((r) => r.data)

export const getLogo = () => client.get('/settings/logo', { responseType: 'blob' }).then((r) => r.data)
export const uploadLogo = (file) => client.putForm('/settings/logo', { file })
export const removeLogo = () => client.delete('/settings/logo')
