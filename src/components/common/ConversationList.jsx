import { useTranslation } from 'react-i18next'
import { NavLink } from 'react-router'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'

/** Each person sees the name of the other one. The owner sees both, without the text. */
export default function ConversationList({ conversations, role, base }) {
  const { t } = useTranslation()
  return (
    <ul className="divide-y overflow-hidden rounded-2xl border bg-card shadow-sm">
      {conversations.map(({ id, parentName, teacherName, studentName, className, lastText, lastFromTeacher, lastMessageAt, unread }) => {
        const name = { PARENT: teacherName, TEACHER: parentName }[role] ?? `${parentName} – ${teacherName}`
        const isOwn = lastFromTeacher === (role === 'TEACHER')
        return (
          <li key={id}>
            <NavLink
              to={`${base}/${id}`}
              className={({ isActive }) => cn('flex items-start gap-3 px-4 py-3 outline-none hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset', isActive && 'bg-accent')}
            >
              <span className="min-w-0 flex-1">
                <span className={cn('block wrap-anywhere', unread ? 'font-semibold' : 'font-medium')}>{name}</span>
                <span className="block text-xs text-muted-foreground wrap-anywhere">{`${studentName} · ${className}`}</span>
                {lastText && <span className={cn('mt-1 block truncate text-sm', !unread && 'text-muted-foreground')}>{isOwn ? t('messages.you', { text: lastText }) : lastText}</span>}
                <span className="mt-0.5 block text-xs text-muted-foreground">{formatDateTime(lastMessageAt)}</span>
              </span>
              {unread > 0 && (
                <span className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground tabular-nums">
                  {unread}
                  <span className="sr-only"> {t('messages.unread')}</span>
                </span>
              )}
            </NavLink>
          </li>
        )
      })}
    </ul>
  )
}
