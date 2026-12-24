import client from './axiosClient'

export const requestApplicationCode = (mobile) =>
  client.post('/institute-applications/codes', { mobile }, { noRefresh: true })
export const applyForInstitute = (values) => client.post('/institute-applications', values, { noRefresh: true })

export const getSettings = () => client.get('/settings').then((r) => r.data)
export const updateSettings = (values) => client.put('/settings', values).then((r) => r.data)

export const getLogo = () => client.get('/settings/logo', { responseType: 'blob' }).then((r) => r.data)
export const uploadLogo = (file) => client.putForm('/settings/logo', { file })
export const removeLogo = () => client.delete('/settings/logo')
