import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as studentApi from '@/api/studentApi'
import { mobile as mobileSchema } from '@/validation/common'

export function useStudents(params) {
  return useQuery({
    queryKey: ['students', params],
    queryFn: () => studentApi.findStudents(params),
    placeholderData: keepPreviousData,
  })
}

export function useSaveStudent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values) => (values.id ? studentApi.updateStudent(values) : studentApi.createStudent(values)),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['students'] }),
        queryClient.invalidateQueries({ queryKey: ['parent'] }),
      ]),
    // Also after a failure: a class may have filled up while the form was open.
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['classes'] }),
  })
}

function useChangeCard(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({ mutationFn, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['students'] }) })
}

export const useGiveCard = () => useChangeCard(studentApi.giveCard)
export const useRemoveCard = () => useChangeCard(studentApi.removeCard)

/** Looks for a registered parent once the number is complete. Gives null when nobody has it. */
export function useParentByMobile(mobile, enabled) {
  return useQuery({
    queryKey: ['parent', mobile],
    queryFn: () =>
      studentApi.findParent(mobile).catch((error) => {
        if (error.code === 'PARENT_NOT_FOUND') return null
        throw error
      }),
    enabled: enabled && mobileSchema.isValidSync(mobile),
    retry: false,
  })
}
