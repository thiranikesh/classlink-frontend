import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'

/**
 * The messages, oldest first. Own messages are on the right. For the owner, who takes no part, the teacher is on the
 * right. The names are there for the owner and for screen readers.
 */
export default function MessageThread({ messages, role, parentName, teacherName, seenId, hasEarlier, loadingEarlier, onEarlier }) {
  const { t } = useTranslation()
  const box = useRef(null)
  const lastId = messages.at(-1)?.id
  useEffect(() => {
    box.current.scrollTop = box.current.scrollHeight
  }, [lastId])

  const isRight = (message) => message.fromTeacher !== (role === 'PARENT')
  const lastOwn = role === 'OWNER' ? undefined : messages.findLast(isRight)
  return (
    <div ref={box} tabIndex={0} role="log" aria-label={t('nav.messages')} className="h-[55svh] min-h-64 space-y-3 overflow-y-auto px-4 py-4 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset">
      {hasEarlier && (
        <div className="text-center">
          <Button variant="outline" size="sm" disabled={loadingEarlier} onClick={onEarlier}>
            {t('messages.earlier')}
          </Button>
        </div>
      )}
      {messages.map((message) => (
        <div key={message.id} className={cn('flex flex-col', isRight(message) ? 'items-end' : 'items-start')}>
          <p className={cn('mb-0.5 text-xs text-muted-foreground', role !== 'OWNER' && 'sr-only')}>{message.fromTeacher ? teacherName : parentName}</p>
          <p className={cn('max-w-[85%] rounded-2xl px-3.5 py-2 text-sm wrap-anywhere whitespace-pre-line', isRight(message) ? 'rounded-br-md bg-primary text-primary-foreground' : 'rounded-bl-md bg-muted')}>{message.text}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {formatDateTime(message.sentAt)}
            {message === lastOwn && ` · ${t(message.id <= seenId ? 'messages.seen' : 'messages.sent')}`}
          </p>
        </div>
      ))}
    </div>
  )
}
