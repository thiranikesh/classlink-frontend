import client from './axiosClient'

export const findStudents = (params) => client.get('/students', { params }).then((r) => r.data)
export const createStudent = (values) => client.post('/students', values).then((r) => r.data)
export const updateStudent = ({ id, ...values }) => client.patch(`/students/${id}`, values).then((r) => r.data)
/** Also replaces a lost card, which stops working at once. */
export const giveCard = ({ id, number }) => client.put(`/students/${id}/card`, { number }).then((r) => r.data)
export const removeCard = (id) => client.delete(`/students/${id}/card`).then((r) => r.data)
export const findParent = (mobile) => client.get('/parents', { params: { mobile } }).then((r) => r.data)
