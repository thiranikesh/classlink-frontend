import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as testApi from '@/api/testApi'

/** Tests open and close by themselves, so lists are read again now and then. */
const OFTEN = 30_000

export function useTests(params) {
  return useQuery({
    queryKey: ['tests', 'list', params.classId, params],
    queryFn: () => testApi.findTests(params),
    refetchInterval: OFTEN,
    // Keeps the old page while the next one loads, but never shows one class's tests as another's.
    placeholderData: (previous, query) => (query?.queryKey[2] === params.classId ? keepPreviousData(previous) : undefined),
  })
}

export function useTest(id) {
  return useQuery({
    queryKey: ['tests', 'one', String(id)],
    queryFn: () => testApi.getTest(id),
    refetchInterval: ({ state }) => (['SCHEDULED', 'OPEN', 'CLOSED'].includes(state.data?.test.state) ? OFTEN / 2 : false),
  })
}

/** Reloads after a refusal too, because a student may have started or the test may have closed. */
function useChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({ mutationFn, onSettled: () => queryClient.invalidateQueries({ queryKey: ['tests'] }) })
}

export const useSaveTest = () => useChange((values) => (values.id ? testApi.updateTest(values) : testApi.createTest(values)))
export const useOpenTest = () => useChange(testApi.openTest)
export const useTakeBackTest = () => useChange(testApi.takeBackTest)
export const useChangeClosing = () => useChange(testApi.changeClosing)

export const useSuggestQuestions = () => useMutation({ mutationFn: testApi.suggestQuestions })

export function useDeleteTest() {
  const queryClient = useQueryClient()
  // Only the lists. The deleted test is still on the screen and must not be loaded again.
  return useMutation({ mutationFn: testApi.deleteTest, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tests', 'list'] }) })
}

export function useMyTests(params) {
  return useQuery({ queryKey: ['myTests', params], queryFn: () => testApi.findMyTests(params), placeholderData: keepPreviousData, refetchInterval: OFTEN })
}

export function useStartTest() {
  const queryClient = useQueryClient()
  return useMutation({ mutationFn: testApi.startTest, onSettled: () => queryClient.invalidateQueries({ queryKey: ['myTests'] }) })
}

export function useSubmitTest() {
  const queryClient = useQueryClient()
  return useMutation({ mutationFn: testApi.submitTest, onSettled: () => queryClient.invalidateQueries({ queryKey: ['myTests'] }) })
}

export function useReview(id) {
  return useQuery({ queryKey: ['testReview', String(id)], queryFn: () => testApi.getReview(id) })
}
