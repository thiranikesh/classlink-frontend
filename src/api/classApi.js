import client from './axiosClient'

const data = (response) => response.data

export const findHalls = (params) => client.get('/halls', { params }).then(data)
export const createHall = (values) => client.post('/halls', values).then(data)
export const updateHall = ({ id, ...values }) => client.patch(`/halls/${id}`, values).then(data)

export const findClasses = (params) => client.get('/classes', { params }).then(data)
export const getClass = (id) => client.get(`/classes/${id}`).then(data)
export const createClass = (values) => client.post('/classes', values).then(data)
export const updateClass = ({ id, ...values }) => client.patch(`/classes/${id}`, values).then(data)

export const addSlot = ({ classId, ...values }) => client.post(`/classes/${classId}/slots`, values).then(data)
export const changeSlot = ({ classId, slotId, ...values }) => client.put(`/classes/${classId}/slots/${slotId}`, values).then(data)
export const endSlot = ({ classId, slotId, from }) => client.delete(`/classes/${classId}/slots/${slotId}`, { params: { from } }).then(data)
export const findSessions = ({ classId, ...params }) => client.get(`/classes/${classId}/sessions`, { params }).then(data)

export const findEnrolments = ({ classId, ...params }) => client.get(`/classes/${classId}/enrolments`, { params }).then(data)
export const enrol = ({ classId, ...values }) => client.post(`/classes/${classId}/enrolments`, values).then(data)
export const endEnrolment = ({ classId, enrolmentId, endDate }) =>
  client.post(`/classes/${classId}/enrolments/${enrolmentId}/end`, { endDate }).then(data)
