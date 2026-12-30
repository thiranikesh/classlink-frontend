import { useQuery } from '@tanstack/react-query'
import { getSmsUsage } from '@/api/smsApi'

export function useSmsUsage(enabled) {
  return useQuery({ queryKey: ['smsUsage'], queryFn: getSmsUsage, enabled })
}
