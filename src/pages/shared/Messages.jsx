import { MessagesSquare, Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import ConversationList from '@/components/common/ConversationList'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import PageHeader from '@/components/common/PageHeader'
import Pager from '@/components/common/Pager'
import SearchInput from '@/components/common/SearchInput'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/hooks/useAuth'
import { useConversations } from '@/hooks/useConversations'
import { useDebounced } from '@/hooks/useDebounced'
import { cn } from '@/lib/utils'
import { HOME } from '@/routes/navigation'
import Conversation from './Conversation'
import NewConversation from './NewConversation'

function Conversations({ role, base }) {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const text = useDebounced(search)
  const { data, error, refetch } = useConversations({ page, search: text || undefined })
  let content
  if (error && !data) content = <ErrorState error={error} onRetry={refetch} />
  else if (!data) content = <Skeleton role="status" aria-label={t('common.loading')} className="h-64 rounded-2xl" />
  else if (!data.items.length) {
    content = (
      <div className="rounded-2xl border bg-card shadow-sm">
        <EmptyState icon={MessagesSquare} title={t(text ? 'common.noMatches' : 'messages.empty')} description={text ? undefined : t(`messages.emptyText.${role}`)} />
      </div>
    )
  } else content = <ConversationList conversations={data.items} role={role} base={base} />
  return (
    <>
      <div className="mb-3">
        <SearchInput
          label={t('messages.search')}
          value={search}
          onChange={(value) => {
            setSearch(value)
            setPage(0)
          }}
        />
      </div>
      {content}
      <Pager page={page} totalPages={data?.totalPages} onChange={setPage} />
    </>
  )
}

/** The list is beside the open conversation. On a phone, only one of them is shown. */
export default function Messages({ isNew = false }) {
  const { t } = useTranslation()
  const { id } = useParams()
  const { role } = useAuth().user
  const base = `${HOME[role]}/messages`
  const isOpen = isNew || id !== undefined
  return (
    <>
      <div className={cn(isOpen && 'hidden lg:block')}>
        <PageHeader title={t('nav.messages')} description={t(`messages.text.${role}`)}>
          {role === 'PARENT' && (
            <Button asChild>
              <Link to={`${base}/new`}>
                <Plus aria-hidden />
                {t('messages.new')}
              </Link>
            </Button>
          )}
        </PageHeader>
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-[20rem_1fr]">
        <div className={cn('min-w-0', isOpen && 'hidden lg:block')}>
          <Conversations role={role} base={base} />
        </div>
        <div className={cn('min-w-0', !isOpen && 'hidden lg:block')}>
          {isNew && <NewConversation role={role} base={base} />}
          {id !== undefined && <Conversation key={id} id={id} role={role} base={base} />}
          {!isOpen && (
            <div className="rounded-2xl border border-dashed">
              <EmptyState icon={MessagesSquare} title={t('messages.choose')} />
            </div>
          )}
        </div>
      </div>
      {role !== 'OWNER' && <p className="mt-4 text-xs text-muted-foreground">{t('messages.ownerReads')}</p>}
    </>
  )
}
