import client from './axiosClient'

const PATH = '/platform/institutes'

export const findInstitutes = (params) => client.get(PATH, { params }).then((r) => r.data)
export const getInstitute = (id) => client.get(`${PATH}/${id}`).then((r) => r.data)
/** The action is approve, reject, suspend or reactivate. */
export const changeInstituteStatus = ({ id, action, reason }) =>
  client.post(`${PATH}/${id}/${action}`, reason ? { reason } : undefined).then((r) => r.data)
export const changeInstituteLimits = ({ id, ...limits }) =>
  client.put(`${PATH}/${id}/limits`, limits).then((r) => r.data)
