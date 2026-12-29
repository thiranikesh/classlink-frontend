import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as feeApi from '@/api/feeApi'

/** Money is always loaded again when a page opens, because adding a student to a class also creates a fee. */
const fresh = { staleTime: 0 }

export function useFees(params) {
  return useQuery({ queryKey: ['fees', 'list', params], queryFn: () => feeApi.findFees(params), placeholderData: keepPreviousData, ...fresh })
}

export function useFeeSummary(params) {
  return useQuery({ queryKey: ['fees', 'summary', params], queryFn: () => feeApi.getFeeSummary(params), enabled: Boolean(params.month), ...fresh })
}

/** What one student still has to pay, oldest first. */
export function useUnpaidFees(studentId) {
  return useQuery({
    queryKey: ['fees', 'unpaid', studentId],
    queryFn: () => feeApi.findFees({ studentId, toPay: true, size: 100 }).then(({ items }) => items.toReversed()),
    enabled: Boolean(studentId),
    ...fresh,
  })
}

export function usePayments(params) {
  return useQuery({ queryKey: ['fees', 'payments', params], queryFn: () => feeApi.findPayments(params), placeholderData: keepPreviousData, ...fresh })
}

export function useMyFees(params, enabled) {
  return useQuery({ queryKey: ['fees', 'mine', params], queryFn: () => feeApi.getMyFees(params), enabled, ...fresh })
}

export function useMyPayments(params, enabled) {
  return useQuery({ queryKey: ['fees', 'myPayments', params], queryFn: () => feeApi.getMyPayments(params), enabled, ...fresh })
}

export function useReceipt(id, own) {
  return useQuery({ queryKey: ['fees', 'receipt', String(id), own], queryFn: () => (own ? feeApi.getMyReceipt(id) : feeApi.getReceipt(id)), ...fresh })
}

/** Reloads after a refusal too, because someone else may have taken a payment. */
function useChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({ mutationFn, onSettled: () => queryClient.invalidateQueries({ queryKey: ['fees'] }) })
}

export const useRecordPayment = () => useChange(feeApi.recordPayment)
export const useVoidPayment = () => useChange(feeApi.voidPayment)
export const useWaiveFee = () => useChange(feeApi.waiveFee)
