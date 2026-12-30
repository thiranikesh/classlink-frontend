import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as sessionApi from '@/api/sessionApi'

/** The user's own week. A parent also gives the child. */
export function useWeek({ from, studentId }, enabled = true) {
  return useQuery({
    queryKey: ['timetable', studentId, from],
    queryFn: () => sessionApi.getWeek({ from, studentId }),
    // Keeps the old week while the next one loads, but never shows one child's week as another's.
    placeholderData: (previous, query) => (query?.queryKey[1] === studentId ? keepPreviousData(previous) : undefined),
    enabled,
  })
}

export function useChildren(enabled) {
  return useQuery({ queryKey: ['children'], queryFn: sessionApi.getChildren, enabled })
}

export function usePreviewChange() {
  return useMutation({ mutationFn: sessionApi.previewChange })
}

export function useChangeSession() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: sessionApi.changeSession,
    onSuccess: () => Promise.all(['classes', 'timetable'].map((key) => queryClient.invalidateQueries({ queryKey: [key] }))),
  })
}
