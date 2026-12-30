import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as platformApi from '@/api/platformApi'

export function useInstitutes(params) {
  return useQuery({
    queryKey: ['institutes', params],
    queryFn: () => platformApi.findInstitutes(params),
    placeholderData: keepPreviousData,
  })
}

export function useInstitute(id) {
  return useQuery({ queryKey: ['institute', id], queryFn: () => platformApi.getInstitute(id), enabled: id != null })
}

function useInstituteChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: (institute) => {
      queryClient.setQueryData(['institute', institute.id], institute)
      return queryClient.invalidateQueries({ queryKey: ['institutes'] })
    },
  })
}

export const useInstituteStatus = () => useInstituteChange(platformApi.changeInstituteStatus)
export const useInstituteLimits = () => useInstituteChange(platformApi.changeInstituteLimits)
