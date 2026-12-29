import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as classApi from '@/api/classApi'

/** The most a list in a form can offer at once. */
const ALL = 100

export function useHalls(params) {
  return useQuery({
    queryKey: ['halls', params],
    queryFn: () => classApi.findHalls(params),
    placeholderData: keepPreviousData,
  })
}

/** Every hall, for choosing one in a form. */
export function useAllHalls() {
  return useHalls({ size: ALL })
}

export function useClasses(params) {
  return useQuery({
    queryKey: ['classes', 'list', params],
    queryFn: () => classApi.findClasses(params),
    placeholderData: keepPreviousData,
  })
}

/** Classes that students can join. Give a grade to see only its classes. */
export function useOpenClasses(grade, enabled = true) {
  const params = { status: 'ACTIVE', grade: grade || undefined, size: ALL }
  return useQuery({ queryKey: ['classes', 'list', params], queryFn: () => classApi.findClasses(params), enabled })
}

export function useClass(id) {
  return useQuery({ queryKey: ['classes', 'one', id], queryFn: () => classApi.getClass(id) })
}

export function useSessions(params) {
  return useQuery({
    queryKey: ['classes', 'sessions', params],
    queryFn: () => classApi.findSessions(params),
    placeholderData: keepPreviousData,
  })
}

export function useEnrolments(params) {
  return useQuery({
    queryKey: ['classes', 'enrolments', params],
    queryFn: () => classApi.findEnrolments(params),
    placeholderData: keepPreviousData,
  })
}

/** Every change can affect seats, times or names shown elsewhere, so all of them reload the same lists. */
function useChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => Promise.all(['classes', 'halls', 'students', 'timetable'].map((key) => queryClient.invalidateQueries({ queryKey: [key] }))),
  })
}

export const useSaveHall = () => useChange((values) => (values.id ? classApi.updateHall(values) : classApi.createHall(values)))
export const useSaveClass = () => useChange((values) => (values.id ? classApi.updateClass(values) : classApi.createClass(values)))
export const useSaveSlot = () => useChange((values) => (values.slotId ? classApi.changeSlot(values) : classApi.addSlot(values)))
export const useEndSlot = () => useChange(classApi.endSlot)
export const useEnrol = () => useChange(classApi.enrol)
export const useEndEnrolment = () => useChange(classApi.endEnrolment)
