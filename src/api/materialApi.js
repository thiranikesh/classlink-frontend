import client from './axiosClient'

const data = (response) => response.data

/** A file of 20 MB can take minutes on a slow phone connection. */
const FILE_TIMEOUT = 10 * 60_000

export const getMyClasses = () => client.get('/me/classes').then(data)

export const findMaterials = ({ classId, ...params }) => client.get(`/classes/${classId}/materials`, { params }).then(data)
export const addMaterial = ({ classId, ...values }) => client.postForm(`/classes/${classId}/materials`, values, { timeout: FILE_TIMEOUT }).then(data)
export const updateMaterial = ({ id, ...values }) => client.patch(`/materials/${id}`, values).then(data)
export const deleteMaterial = (id) => client.delete(`/materials/${id}`)
export const downloadMaterial = (id) => client.get(`/materials/${id}/file`, { responseType: 'blob', timeout: FILE_TIMEOUT }).then(data)
