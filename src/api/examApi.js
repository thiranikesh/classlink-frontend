import client from './axiosClient'

const data = (response) => response.data

export const findExams = ({ classId, ...params }) => client.get(`/classes/${classId}/exams`, { params }).then(data)
export const getExam = (id) => client.get(`/exams/${id}`).then(data)
export const createExam = ({ classId, ...values }) => client.post(`/classes/${classId}/exams`, values).then(data)
export const updateExam = ({ id, ...values }) => client.patch(`/exams/${id}`, values).then(data)
export const deleteExam = (id) => client.delete(`/exams/${id}`)

export const saveMarks = ({ id, ...values }) => client.put(`/exams/${id}/marks`, values).then(data)
/** Checks that the marks can be published and shows the SMS, without changing anything. */
export const previewPublish = ({ id, version }) => client.post(`/exams/${id}/publish/preview`, { version }).then(data)
export const publishExam = ({ id, version }) => client.post(`/exams/${id}/publish`, { version }).then(data)
export const correctMark = ({ id, studentId, ...values }) => client.patch(`/exams/${id}/marks/${studentId}`, values).then(data)

/** The user's own published results. A parent also gives the child. */
export const getResults = (params) => client.get('/me/results', { params }).then(data)
export const getStudentResults = ({ classId, studentId, ...params }) =>
  client.get(`/classes/${classId}/students/${studentId}/results`, { params }).then(data)
