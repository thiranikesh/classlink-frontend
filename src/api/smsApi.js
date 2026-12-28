import client from './axiosClient'

export const getSmsUsage = () => client.get('/sms/usage').then((r) => r.data)
