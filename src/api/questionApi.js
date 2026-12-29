import client from './axiosClient'

const data = (response) => response.data

/** Whether the student may ask the AI, and how many questions are left today. */
export const getAllowance = () => client.get('/me/questions/allowance').then(data)
export const findMyQuestions = (params) => client.get('/me/questions', { params }).then(data)
/** The AI needs more time than other requests. */
export const ask = (values) => client.post('/me/questions', values, { timeout: 90_000 }).then(data)
export const reportAnswer = (id) => client.post(`/me/questions/${id}/report`).then(data)

/** For the teacher of the class. */
export const findClassQuestions = ({ classId, ...params }) => client.get(`/classes/${classId}/questions`, { params }).then(data)
export const correctAnswer = ({ id, ...values }) => client.put(`/questions/${id}/correction`, values).then(data)
