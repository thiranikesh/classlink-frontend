import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as instituteApi from '@/api/instituteApi'

export function useSettings() {
  return useQuery({ queryKey: ['settings'], queryFn: instituteApi.getSettings })
}

export function useUpdateSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: instituteApi.updateSettings,
    onSuccess: (settings) => queryClient.setQueryData(['settings'], settings),
  })
}

function toDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

/** Null when the institute has no logo. It needs the login token, so an <img> cannot load it from the API directly. */
export function useLogo(enabled) {
  return useQuery({
    queryKey: ['logo'],
    queryFn: () =>
      instituteApi.getLogo().then(toDataUrl, (error) => {
        if (error.status === 404) return null
        throw error
      }),
    enabled,
    // It is on every page and rarely changes.
    staleTime: Infinity,
  })
}

/** Uploads the given file, or removes the logo when there is none. */
export function useChangeLogo() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (file) => (file ? instituteApi.uploadLogo(file) : instituteApi.removeLogo()),
    onSuccess: async (_, file) => {
      if (!file) queryClient.setQueryData(['logo'], null)
      queryClient.setQueryData(['settings'], (settings) => settings && { ...settings, hasLogo: Boolean(file) })
      if (file) await queryClient.invalidateQueries({ queryKey: ['logo'] })
    },
  })
}
