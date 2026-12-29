import { ArrowLeft, UsersRound } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import MessageBox from '@/components/common/MessageBox'
import Notice from '@/components/common/Notice'
import { Skeleton } from '@/components/ui/skeleton'
import { useContacts, useStartConversation } from '@/hooks/useConversations'

const keyOf = ({ parentId, studentId, classId }) => `${parentId}-${studentId}-${classId}`

/** A parent chooses a teacher. A teacher comes from the page of a student, and chooses a parent when there are two. */
export default function NewConversation({ role, base }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [chosenKey, setChosenKey] = useState(null)
  const isTeacher = role === 'TEACHER'
  const { data: contacts, error, refetch } = useContacts(isTeacher ? { classId: params.get('class') ?? undefined, studentId: params.get('student') ?? undefined } : {})
  const { mutateAsync: start } = useStartConversation()
  const chosen = contacts?.length === 1 ? contacts[0] : contacts?.find((contact) => keyOf(contact) === chosenKey)
  if (chosen?.conversationId) return <Navigate to={`${base}/${chosen.conversationId}`} replace />

  const nameOf = (contact) => (isTeacher ? `${contact.parentName} (${t(`students.relationships.${contact.relationship}`)})` : contact.teacherName)
  const send = async (text) => {
    const { conversationId } = await start({ classId: chosen.classId, studentId: chosen.studentId, parentId: chosen.parentId, text })
    navigate(`${base}/${conversationId}`, { replace: true })
  }
  let content
  if (error && !contacts) content = <ErrorState error={error} onRetry={refetch} />
  else if (!contacts) content = <Skeleton role="status" aria-label={t('common.loading')} className="h-48 rounded-2xl" />
  else if (!contacts.length) {
    content = (
      <div className="rounded-2xl border bg-card shadow-sm">
        <EmptyState icon={UsersRound} title={t('messages.noContacts')} description={t(isTeacher ? 'messages.noContactsTeacher' : 'messages.noContactsParent')} />
      </div>
    )
  } else if (!chosen) {
    content = (
      <section className="rounded-2xl border bg-card shadow-sm">
        <h2 className="border-b px-4 py-3 font-semibold">{t(isTeacher ? 'messages.chooseParent' : 'messages.chooseTeacher')}</h2>
        <ul className="divide-y">
          {contacts.map((contact) => (
            <li key={keyOf(contact)}>
              <button type="button" onClick={() => setChosenKey(keyOf(contact))} className="w-full px-4 py-3 text-left outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset">
                <span className="block font-medium wrap-anywhere">{nameOf(contact)}</span>
                <span className="block text-sm text-muted-foreground wrap-anywhere">{`${contact.studentName} · ${contact.className}`}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    )
  } else {
    content = (
      <section aria-label={t('messages.new')} className="rounded-2xl border bg-card shadow-sm">
        <header className="border-b px-4 py-3">
          <h2 className="font-semibold wrap-anywhere">{nameOf(chosen)}</h2>
          <p className="text-sm text-muted-foreground wrap-anywhere">{`${chosen.studentName} · ${chosen.className}`}</p>
        </header>
        {isTeacher && !chosen.parentJoined && (
          <div className="p-3">
            <Notice>{t('messages.notJoined')}</Notice>
          </div>
        )}
        <MessageBox onSend={send} />
      </section>
    )
  }
  return (
    <div className="space-y-3">
      <Link to={base} className="inline-flex items-center gap-1.5 rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring lg:hidden">
        <ArrowLeft className="size-4" aria-hidden />
        {t('nav.messages')}
      </Link>
      {content}
    </div>
  )
}
