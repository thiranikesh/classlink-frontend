import InstituteLogo from '@/components/common/InstituteLogo'
import { cn } from '@/lib/utils'

/** The institute's logo and name. Large on the first page; elsewhere only small screens need it, as they hide the menu. */
export default function InstituteBanner({ name, logo, large }) {
  return (
    <div
      className={cn(
        'mb-6 flex items-center rounded-2xl bg-sidebar text-white shadow-sm print:hidden',
        large ? 'gap-4 p-5 sm:gap-6 sm:p-7' : 'gap-3 p-3 lg:hidden',
      )}
    >
      <InstituteLogo name={name} src={logo} className={large ? 'size-18 rounded-2xl text-2xl sm:size-24 sm:text-3xl' : 'size-11 text-base'} />
      <p className={cn('min-w-0 font-bold tracking-tight text-balance wrap-anywhere', large ? 'text-2xl leading-tight sm:text-4xl' : 'line-clamp-2 leading-snug')}>{name}</p>
    </div>
  )
}
