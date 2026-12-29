import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as examApi from '@/api/examApi'

export function useExams(params) {
  return useQuery({
    queryKey: ['exams', 'list', params.classId, params],
    queryFn: () => examApi.findExams(params),
    // Keeps the old page while the next one loads, but never shows one class's exams as another's.
    placeholderData: (previous, query) => (query?.queryKey[2] === params.classId ? keepPreviousData(previous) : undefined),
  })
}

export function useExam(id) {
  return useQuery({ queryKey: ['exams', 'one', String(id)], queryFn: () => examApi.getExam(id) })
}

/** The user's own results, newest first. A parent also gives the child. */
export function useResults(params, enabled = true) {
  return useQuery({ queryKey: ['results', params], queryFn: () => examApi.getResults(params), enabled })
}

/** One student's results in one class, for staff. */
export function useStudentResults(params) {
  return useQuery({ queryKey: ['exams', 'student', params], queryFn: () => examApi.getStudentResults(params) })
}

/** Reloads after a refusal too, because someone else may have changed the marks. */
function useChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({ mutationFn, onSettled: () => queryClient.invalidateQueries({ queryKey: ['exams'] }) })
}

export const useSaveExam = () => useChange((values) => (values.id ? examApi.updateExam(values) : examApi.createExam(values)))
export const useSaveMarks = () => useChange(examApi.saveMarks)
export const usePublishExam = () => useChange(examApi.publishExam)
export const useCorrectMark = () => useChange(examApi.correctMark)
export const usePreviewPublish = () => useMutation({ mutationFn: examApi.previewPublish })

export function useDeleteExam() {
  const queryClient = useQueryClient()
  // Only the lists. The deleted exam is still on the screen and must not be loaded again.
  return useMutation({ mutationFn: examApi.deleteExam, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['exams', 'list'] }) })
}
