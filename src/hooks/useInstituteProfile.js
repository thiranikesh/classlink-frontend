import { useQuery } from '@tanstack/react-query'
import { getInstituteProfile, publicLogoUrl } from '@/api/instituteApi'

/** The name and logo address of an institute, for people who have not logged in. */
export function useInstituteProfile(code) {
  return useQuery({
    queryKey: ['instituteProfile', code],
    queryFn: () => getInstituteProfile(code).then(({ name, hasLogo }) => ({ name, logo: hasLogo ? publicLogoUrl(code) : null })),
    enabled: Boolean(code),
  })
}
