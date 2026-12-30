import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { findAuditEntries } from '@/api/auditApi'

export function useAuditLog(params) {
  return useQuery({
    queryKey: ['audit-log', params],
    queryFn: () => findAuditEntries(params),
    placeholderData: keepPreviousData,
  })
}
