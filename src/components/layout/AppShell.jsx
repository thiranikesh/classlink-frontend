import { LogOut, Menu } from 'lucide-react'
import { Suspense, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink, Outlet, useLocation } from 'react-router'
import LanguageSwitch from '@/components/common/LanguageSwitch'
import InstituteLogo from '@/components/common/InstituteLogo'
import Logo from '@/components/common/Logo'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import InstituteBanner from './InstituteBanner'

function Navigation({ items, onNavigate }) {
  const { t } = useTranslation()
  return (
    <nav aria-label={t('common.menu')} className="space-y-1">
      {items.map(({ to, label, icon: Icon, end, count = 0 }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-highlight',
              isActive ? 'bg-sidebar-accent text-white' : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-white',
            )
          }
        >
          <Icon className="size-4.5" aria-hidden />
          {t(label)}
          {count > 0 && (
            <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-highlight px-1.5 text-xs font-semibold text-sidebar tabular-nums">
              {count > 99 ? '99+' : count}
              <span className="sr-only"> {t('messages.unread')}</span>
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  )
}

/** The institute at the top of the menu. A platform admin belongs to none and sees ClassLink. */
function Brand({ name, logo }) {
  if (!name) return <Logo className="px-2 py-2 text-white" />
  return (
    <span className="flex flex-col items-center gap-3 px-2 pt-2 text-center">
      <InstituteLogo name={name} src={logo} className="size-20 rounded-2xl text-2xl" />
      <span className="line-clamp-3 text-lg leading-snug font-bold text-balance text-white wrap-anywhere" title={name}>
        {name}
      </span>
    </span>
  )
}

/** The frame around every page after login. */
export default function AppShell({ user, logo, items, onLanguageChange, onLogout }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const isHome = items.some(({ to, end }) => end && to === pathname.replace(/\/$/, ''))
  const name = user.instituteName
  const poweredBy = name && <p className="mt-auto px-3 pt-4 text-center text-xs text-sidebar-foreground/70">{t('common.poweredBy')}</p>

  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[16rem_1fr] print:block">
      <a href="#content" className="sr-only z-50 rounded-md bg-card px-4 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        {t('common.skipToContent')}
      </a>
      <aside className="sticky top-0 hidden h-svh flex-col overflow-y-auto bg-sidebar p-4 text-sidebar-foreground lg:flex print:hidden">
        <Brand name={name} logo={logo} />
        <p className="mt-1 mb-4 px-3 text-center text-xs text-sidebar-foreground/70">{t(`roles.${user.role}`)}</p>
        <Navigation items={items} />
        {poweredBy}
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur sm:px-6 print:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="relative lg:hidden" aria-label={t('common.openMenu')}>
                <Menu />
                {items.some(({ count }) => count > 0) && <span className="absolute top-1.5 right-1.5 size-2.5 rounded-full border-2 border-background bg-destructive" aria-hidden />}
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="overflow-y-auto border-0 bg-sidebar p-4 text-sidebar-foreground">
              <SheetHeader className="p-0">
                <SheetTitle>
                  <Brand name={name} logo={logo} />
                </SheetTitle>
                <SheetDescription className="px-3 text-center text-xs text-sidebar-foreground/70">{t(`roles.${user.role}`)}</SheetDescription>
              </SheetHeader>
              <Navigation items={items} onNavigate={() => setOpen(false)} />
              {poweredBy}
            </SheetContent>
          </Sheet>
          <div className="ml-auto flex items-center gap-3">
            <LanguageSwitch onChange={onLanguageChange} />
            <div className="hidden text-right leading-tight sm:block">
              <p className="text-sm font-medium">{user.fullName}</p>
              <p className="text-xs text-muted-foreground">{t(`roles.${user.role}`)}</p>
            </div>
            <Button variant="outline" size="icon" onClick={onLogout} aria-label={t('auth.logout')} title={t('auth.logout')}>
              <LogOut />
            </Button>
          </div>
        </header>
        <main id="content" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 outline-none sm:px-6 print:max-w-none print:p-0">
          {name && <InstituteBanner name={name} logo={logo} large={isHome} />}
          <Suspense fallback={<Skeleton className="h-64 rounded-2xl" />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  )
}
