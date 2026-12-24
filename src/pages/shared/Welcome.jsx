import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import PageHeader from '@/components/common/PageHeader'
import SmsUsageNotice from '@/components/common/SmsUsageNotice'
import { useAuth } from '@/hooks/useAuth'
import { useSmsUsage } from '@/hooks/useSmsUsage'
import { NAVIGATION } from '@/routes/navigation'

/** The first page after login, until each role gets its own dashboard. */
export default function Welcome() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const { data: smsUsage } = useSmsUsage(user.role === 'OWNER')
  const links = NAVIGATION[user.role].filter((item) => !item.end)

  return (
    <>
      <PageHeader title={t('welcome.title', { name: user.fullName })} description={t(links.length ? 'welcome.text' : 'welcome.nothingYet')} />
      <SmsUsageNotice usage={smsUsage} />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {links.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <Link to={to} className="group flex h-full items-center gap-4 rounded-2xl border bg-card p-5 shadow-sm transition-colors outline-none hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-ring">
              <span className="grid size-11 place-items-center rounded-xl bg-accent text-primary">
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="flex-1 font-medium">{t(label)}</span>
              <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
