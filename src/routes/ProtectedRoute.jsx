import { LoaderCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Navigate } from 'react-router'
import { toast } from 'sonner'
import AppShell from '@/components/layout/AppShell'
import { useAuth } from '@/hooks/useAuth'
import { errorMessage } from '@/lib/errors'
import { HOME, lastLoginPath, NAVIGATION } from './navigation'

/** Improves the experience only. The backend makes the real decision on every request. */
export default function ProtectedRoute({ role }) {
  const { t } = useTranslation()
  const { user, loading, logout, changeLanguage } = useAuth()

  if (loading) {
    return (
      <div role="status" className="grid min-h-svh place-items-center">
        <LoaderCircle className="size-7 animate-spin text-primary" aria-hidden />
        <span className="sr-only">{t('common.loading')}</span>
      </div>
    )
  }
  if (!user) return <Navigate to={lastLoginPath()} replace />
  if (user.role !== role) return <Navigate to={HOME[user.role]} replace />

  const showError = (error) => toast.error(errorMessage(error, t))
  return (
    <AppShell
      user={user}
      items={NAVIGATION[role]}
      onLogout={() => logout().catch(showError)}
      onLanguageChange={(language) => changeLanguage(language).catch(showError)}
    />
  )
}
