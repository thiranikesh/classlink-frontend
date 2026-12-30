import client from './axiosClient'

export const getSmsUsage = () => client.get('/sms/usage').then((r) => r.data)
export const findSms = (params) => client.get('/sms', { params }).then((r) => r.data)
