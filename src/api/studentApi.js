import client from './axiosClient'

export const findStudents = (params) => client.get('/students', { params }).then((r) => r.data)
export const createStudent = (values) => client.post('/students', values).then((r) => r.data)
export const updateStudent = ({ id, ...values }) => client.patch(`/students/${id}`, values).then((r) => r.data)
export const findParent = (mobile) => client.get('/parents', { params: { mobile } }).then((r) => r.data)
