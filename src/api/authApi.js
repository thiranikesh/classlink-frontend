import client from './axiosClient'

export const login = (values) => client.post('/auth/login', values, { noRefresh: true }).then((r) => r.data)
export const logout = () => client.post('/auth/logout', null, { noRefresh: true })
export const requestPasswordCode = (values) => client.post('/auth/codes', values, { noRefresh: true })
export const setPassword = (values) => client.post('/auth/password', values, { noRefresh: true })
export const saveLanguage = (language) => client.put('/me/language', { language: language.toUpperCase() })
