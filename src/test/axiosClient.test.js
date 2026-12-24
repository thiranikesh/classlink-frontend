import { AxiosError } from 'axios'
import { beforeEach, expect, test, vi } from 'vitest'
import client, { setSessionEndHandler } from '@/api/axiosClient'
import { tokenStore } from '@/api/tokenStore'

let refreshes
let refreshStatus

function answer(config, status, data) {
  const response = { status, data, config, headers: {} }
  return status < 400 ? Promise.resolve(response) : Promise.reject(new AxiosError('failed', '', config, null, response))
}

beforeEach(() => {
  refreshes = 0
  refreshStatus = 200
  tokenStore.set('old')
  client.defaults.adapter = async (config) => {
    if (config.url === '/auth/refresh') {
      refreshes++
      return answer(config, refreshStatus, refreshStatus === 200 ? { accessToken: 'new' } : { code: 'TOKEN_INVALID' })
    }
    if (config.url === '/taken') return answer(config, 409, { code: 'EMAIL_TAKEN' })
    return config.headers.Authorization === 'Bearer new' ? answer(config, 200, 'ok') : answer(config, 401, {})
  }
})

test('several failed requests share one refresh and are then repeated', async () => {
  const results = await Promise.all([client.get('/a'), client.get('/b'), client.get('/c')])
  expect(results.map((result) => result.data)).toEqual(['ok', 'ok', 'ok'])
  expect(refreshes).toBe(1)
})

test('a refused refresh ends the login', async () => {
  refreshStatus = 401
  const ended = vi.fn()
  setSessionEndHandler(ended)
  await expect(client.get('/a')).rejects.toMatchObject({ code: 'TOKEN_INVALID' })
  expect(ended).toHaveBeenCalledOnce()
  expect(tokenStore.get()).toBeNull()
})

test('a server problem during refresh does not end the login', async () => {
  refreshStatus = 500
  const ended = vi.fn()
  setSessionEndHandler(ended)
  await expect(client.get('/a')).rejects.toMatchObject({ status: 500 })
  expect(ended).not.toHaveBeenCalled()
})

test('errors keep the backend code', async () => {
  await expect(client.get('/taken')).rejects.toMatchObject({ status: 409, code: 'EMAIL_TAKEN' })
})
