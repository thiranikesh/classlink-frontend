import client from './axiosClient'

const data = (response) => response.data

/** The code is a card number or a student ID. The class is given only when the student has more than one now. */
export const tap = (values) => client.post('/door/taps', values).then(data)
export const getAttendance = (sessionId) => client.get(`/sessions/${sessionId}/attendance`).then(data)
