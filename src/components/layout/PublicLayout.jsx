import { Link, Outlet } from 'react-router'
import { useTranslation } from 'react-i18next'
import LanguageSwitch from '@/components/common/LanguageSwitch'
import Logo from '@/components/common/Logo'

export default function PublicLayout({ onLanguageChange }) {
  const { t } = useTranslation()
  return (
    <div className="flex min-h-svh flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-4">
        <Link to="/" aria-label={t('common.home')} className="rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Logo />
        </Link>
        <LanguageSwitch onChange={onLanguageChange} />
      </header>
      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>
    </div>
  )
}
