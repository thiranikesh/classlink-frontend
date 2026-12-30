import client from './axiosClient'

const data = (response) => response.data

export const findConversations = (params) => client.get('/conversations', { params }).then(data)
export const getUnread = () => client.get('/conversations/unread').then(data)
/** Who the user may write to. A teacher gives a class and a student. */
export const findContacts = (params) => client.get('/conversations/contacts', { params }).then(data)
export const startConversation = (values) => client.post('/conversations', values).then(data)
/** Each call by an owner is recorded in the change history. */
export const getMessages = ({ id, before }) => client.get(`/conversations/${id}/messages`, { params: { before } }).then(data)
export const sendMessage = ({ id, text }) => client.post(`/conversations/${id}/messages`, { text }).then(data)
export const markRead = ({ id, messageId }) => client.post(`/conversations/${id}/read`, { messageId })
