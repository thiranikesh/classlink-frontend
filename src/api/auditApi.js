import client from './axiosClient'

export const findAuditEntries = (params) => client.get('/audit-log', { params }).then((r) => r.data)
