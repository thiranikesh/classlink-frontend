import { ArrowLeft } from 'lucide-react'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import ErrorState from '@/components/common/ErrorState'
import MessageBox from '@/components/common/MessageBox'
import MessageThread from '@/components/common/MessageThread'
import Notice from '@/components/common/Notice'
import { Skeleton } from '@/components/ui/skeleton'
import { useMarkRead, useMessages, useSendMessage } from '@/hooks/useConversations'

/** One conversation. Opening it tells the other person that the messages were seen, except for the owner. */
export default function Conversation({ id, role, base }) {
  const { t } = useTranslation()
  const isOwner = role === 'OWNER'
  const { data, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useMessages(id, isOwner)
  const { mutate: markRead } = useMarkRead()
  const { mutateAsync: send } = useSendMessage()

  const info = data?.pages[0]
  const messages = data ? data.pages.toReversed().flatMap((page) => page.messages) : []
  const isParent = role === 'PARENT'
  const ownReadId = isParent ? info?.parentReadId : info?.teacherReadId
  const lastReceivedId = messages.findLast(({ fromTeacher }) => fromTeacher === isParent)?.id
  useEffect(() => {
    if (!isOwner && lastReceivedId > ownReadId) markRead({ id, messageId: lastReceivedId })
  }, [isOwner, id, lastReceivedId, ownReadId, markRead])

  const back = (
    <Link to={base} className="inline-flex items-center gap-1.5 rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring lg:hidden">
      <ArrowLeft className="size-4" aria-hidden />
      {t('nav.messages')}
    </Link>
  )
  if (!data) {
    return (
      <div className="space-y-3">
        {back}
        {error ? <ErrorState error={error} onRetry={refetch} /> : <Skeleton role="status" aria-label={t('common.loading')} className="h-96 rounded-2xl" />}
      </div>
    )
  }
  const { parentName, teacherName, studentName, studentId, classId, className, canWrite } = info
  const about = `${studentName} · ${className}`
  return (
    <div className="space-y-3">
      {back}
      <section aria-label={t('messages.conversation')} className="rounded-2xl border bg-card shadow-sm">
        <header className="border-b px-4 py-3">
          <h2 className="font-semibold wrap-anywhere">{{ PARENT: teacherName, TEACHER: parentName }[role] ?? `${parentName} – ${teacherName}`}</h2>
          <p className="text-sm text-muted-foreground wrap-anywhere">
            {role === 'TEACHER' ? (
              <Link to={`/teacher/progress/${classId}/students/${studentId}`} className="rounded-sm outline-none hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring">
                {about}
              </Link>
            ) : (
              about
            )}
          </p>
        </header>
        <MessageThread
          messages={messages}
          role={role}
          parentName={parentName}
          teacherName={teacherName}
          seenId={isParent ? info.teacherReadId : info.parentReadId}
          hasEarlier={hasNextPage}
          loadingEarlier={isFetchingNextPage}
          onEarlier={() => fetchNextPage()}
        />
        {canWrite && !isOwner && <MessageBox onSend={(text) => send({ id, text })} />}
        {!canWrite && !isOwner && (
          <div className="border-t p-3">
            <Notice>{t('messages.closed')}</Notice>
          </div>
        )}
      </section>
    </div>
  )
}
