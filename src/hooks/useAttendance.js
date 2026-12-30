import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as attendanceApi from '@/api/attendanceApi'

function useAttendanceChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({ mutationFn, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['attendance'] }) })
}

export const useTap = () => useAttendanceChange(attendanceApi.tap)
export const useExcuse = () => useAttendanceChange(attendanceApi.excuse)
export const useRemoveExcuse = () => useAttendanceChange(attendanceApi.removeExcuse)
export const useLetIn = () => useAttendanceChange(attendanceApi.letIn)

/** Loads again while it is open, because students keep arriving. */
export function useAttendance(sessionId) {
  return useQuery({ queryKey: ['attendance', sessionId], queryFn: () => attendanceApi.getAttendance(sessionId), staleTime: 0, refetchInterval: 15_000 })
}

export function useUnmarkedClasses() {
  return useQuery({ queryKey: ['attendance', 'unmarked'], queryFn: attendanceApi.getUnmarkedClasses, refetchInterval: 60_000 })
}
