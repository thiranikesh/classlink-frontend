import client from './axiosClient'

const data = (response) => response.data

export const findFees = (params) => client.get('/fee-records', { params }).then(data)
export const getFeeSummary = (params) => client.get('/fee-records/summary', { params }).then(data)
export const waiveFee = ({ id, ...values }) => client.post(`/fee-records/${id}/waivers`, values).then(data)

export const findPayments = (params) => client.get('/payments', { params }).then(data)
export const recordPayment = (values) => client.post('/payments', values).then(data)
export const voidPayment = ({ id, reason }) => client.post(`/payments/${id}/void`, { reason }).then(data)
export const getReceipt = (id) => client.get(`/payments/${id}/receipt`).then(data)

/** The user's own fees and payments. A parent also gives the child. */
export const getMyFees = (params) => client.get('/me/fees', { params }).then(data)
export const getMyPayments = (params) => client.get('/me/payments', { params }).then(data)
export const getMyReceipt = (id) => client.get(`/me/payments/${id}/receipt`).then(data)
