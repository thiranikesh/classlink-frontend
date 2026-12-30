import { LoaderCircle } from 'lucide-react'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { instituteUrl } from '@/lib/address'
import NotFound from '@/pages/public/NotFound'

/** Moves from /i/sipwin/login on the main address to the institute's own address. */
export default function InstituteRedirect({ path }) {
  const { t } = useTranslation()
  const { code } = useParams()
  // The code becomes part of the address, so anything else could lead to another site.
  const valid = /^[a-z][a-z0-9]{2,19}$/.test(code)
  useEffect(() => {
    if (valid) window.location.replace(instituteUrl(code, path))
  }, [valid, code, path])

  if (!valid) return <NotFound />
  return (
    <div role="status" className="grid flex-1 place-items-center">
      <LoaderCircle className="size-7 animate-spin text-primary" aria-hidden />
      <span className="sr-only">{t('common.loading')}</span>
    </div>
  )
}
