import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { findSms } from '@/api/smsApi'

/** Loads again every ten seconds, so a message appears soon after a card was tapped. */
export function useSmsHistory(params) {
  return useQuery({ queryKey: ['sms', params], queryFn: () => findSms(params), placeholderData: keepPreviousData, staleTime: 0, refetchInterval: 10_000 })
}
