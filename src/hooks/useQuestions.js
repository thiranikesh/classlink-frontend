import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as questionApi from '@/api/questionApi'

/** Keeps the old page while the next one loads, but never shows one class's questions as another's. */
const sameClass = (classId) => (previous, query) => (query?.queryKey[2] === classId ? keepPreviousData(previous) : undefined)

export function useAllowance() {
  return useQuery({ queryKey: ['questions', 'allowance'], queryFn: questionApi.getAllowance })
}

export function useMyQuestions(params) {
  return useQuery({ queryKey: ['questions', 'mine', params.classId, params], queryFn: () => questionApi.findMyQuestions(params), placeholderData: sameClass(params.classId) })
}

export function useClassQuestions(params) {
  return useQuery({ queryKey: ['questions', 'class', params.classId, params], queryFn: () => questionApi.findClassQuestions(params), placeholderData: sameClass(params.classId) })
}

/** Reloads after a refusal too, because the limit or the answer may have changed. */
function useChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({ mutationFn, onSettled: () => queryClient.invalidateQueries({ queryKey: ['questions'] }) })
}

export const useAsk = () => useChange(questionApi.ask)
export const useReportAnswer = () => useChange(questionApi.reportAnswer)
export const useCorrectAnswer = () => useChange(questionApi.correctAnswer)
