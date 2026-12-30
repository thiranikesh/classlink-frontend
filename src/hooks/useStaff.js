import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as staffApi from '@/api/staffApi'

export function useStaff(params) {
  return useQuery({
    queryKey: ['staff', params],
    queryFn: () => staffApi.findStaff(params),
    placeholderData: keepPreviousData,
  })
}

export function useSaveStaff() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values) => (values.id ? staffApi.updateStaff(values) : staffApi.createStaff(values)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['staff'] }),
  })
}
