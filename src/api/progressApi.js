import client from './axiosClient'

const data = (response) => response.data

/** For the teacher of the class. */
export const getClassProgress = (classId) => client.get(`/classes/${classId}/progress`).then(data)
export const getStudentProgress = ({ classId, studentId }) => client.get(`/classes/${classId}/students/${studentId}/progress`).then(data)
