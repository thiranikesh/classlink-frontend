import client from './axiosClient'

const data = (response) => response.data

/** The action is cancel or move. A preview checks the change and shows its SMS, without changing anything. */
export const changeSession = ({ id, action, ...values }) => client.post(`/sessions/${id}/${action}`, values).then(data)
export const previewChange = ({ id, action, ...values }) => client.post(`/sessions/${id}/${action}/preview`, values).then(data)

export const getWeek = (params) => client.get('/me/timetable', { params }).then(data)
export const getChildren = () => client.get('/me/children').then(data)
