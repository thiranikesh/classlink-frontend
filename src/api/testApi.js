import client from './axiosClient'

const data = (response) => response.data

export const findTests = ({ classId, ...params }) => client.get(`/classes/${classId}/tests`, { params }).then(data)
export const getTest = (id) => client.get(`/tests/${id}`).then(data)
export const createTest = ({ classId, ...values }) => client.post(`/classes/${classId}/tests`, values).then(data)
/** Replaces the whole test, with all its questions. */
export const updateTest = ({ id, ...values }) => client.put(`/tests/${id}`, values).then(data)
export const deleteTest = (id) => client.delete(`/tests/${id}`)
export const openTest = ({ id, version }) => client.post(`/tests/${id}/open`, { version }).then(data)
export const takeBackTest = ({ id, version }) => client.post(`/tests/${id}/take-back`, { version }).then(data)
export const changeClosing = ({ id, ...values }) => client.post(`/tests/${id}/closing`, values).then(data)

/** Asks the AI for questions, without saving them. The AI needs more time than other requests. */
export const suggestQuestions = ({ id, ...values }) => client.post(`/tests/${id}/ai-questions`, values, { timeout: 90_000 }).then(data)

/** The student's own tests, without the questions. */
export const findMyTests = (params) => client.get('/me/tests', { params }).then(data)
/** Starts the test, or continues it when it was started before. */
export const startTest = (id) => client.post(`/me/tests/${id}/start`).then(data)
export const saveAnswer = ({ id, questionId, choice }) => client.put(`/me/tests/${id}/answers/${questionId}`, { choice })
export const submitTest = (id) => client.post(`/me/tests/${id}/submit`)
export const getReview = (id) => client.get(`/me/tests/${id}/review`).then(data)
