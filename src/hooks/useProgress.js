import { useQuery } from '@tanstack/react-query'
import * as progressApi from '@/api/progressApi'

/** Under "exams", so that a published or corrected mark reloads the progress too. */
export function useClassProgress(classId) {
  return useQuery({ queryKey: ['exams', 'progress', String(classId)], queryFn: () => progressApi.getClassProgress(classId) })
}

export function useStudentProgress({ classId, studentId }) {
  return useQuery({ queryKey: ['exams', 'progress', String(classId), String(studentId)], queryFn: () => progressApi.getStudentProgress({ classId, studentId }) })
}
