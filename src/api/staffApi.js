import client from './axiosClient'

export const findStaff = (params) => client.get('/staff', { params }).then((r) => r.data)
export const createStaff = (values) => client.post('/staff', values).then((r) => r.data)
export const updateStaff = ({ id, ...values }) => client.patch(`/staff/${id}`, values).then((r) => r.data)
