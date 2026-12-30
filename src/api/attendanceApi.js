import client from './axiosClient'

const data = (response) => response.data

/** The code is a card number or a student ID. The class is given only when the student has more than one now. */
export const tap = (values) => client.post('/door/taps', values).then(data)
export const getAttendance = (sessionId) => client.get(`/sessions/${sessionId}/attendance`).then(data)
export const excuse = ({ sessionId, studentId, reason }) => client.put(`/sessions/${sessionId}/students/${studentId}/excuse`, { reason }).then(data)
export const removeExcuse = ({ sessionId, studentId, reason }) => client.delete(`/sessions/${sessionId}/students/${studentId}/excuse`, { data: { reason } }).then(data)
/** Classes of the last day to which nobody was marked. */
export const getUnmarkedClasses = () => client.get('/door/unmarked-classes').then(data)
export const letIn = ({ studentId, reason }) => client.post(`/students/${studentId}/door-pass`, { reason }).then(data)
