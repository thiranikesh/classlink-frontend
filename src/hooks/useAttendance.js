import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as attendanceApi from '@/api/attendanceApi'

export function useTap() {
  const queryClient = useQueryClient()
  return useMutation({ mutationFn: attendanceApi.tap, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['attendance'] }) })
}

/** Loads again while it is open, because students keep arriving. */
export function useAttendance(sessionId) {
  return useQuery({ queryKey: ['attendance', sessionId], queryFn: () => attendanceApi.getAttendance(sessionId), staleTime: 0, refetchInterval: 15_000 })
}
