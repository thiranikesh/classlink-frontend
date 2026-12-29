import { MessageSquareText } from 'lucide-react'
import { useTranslation } from 'react-i18next'

/** Shows how many SMS a change sends, with an example. */
export default function SmsPreview({ notice, emptyText }) {
  const { t } = useTranslation()
  return (
    <div role="status" className="rounded-lg border bg-accent px-3.5 py-3 text-sm">
      <p className="flex items-center gap-2 font-medium">
        <MessageSquareText className="size-4 text-primary" aria-hidden />
        {notice.messages ? t('sessions.smsCount', { messages: notice.messages, parts: notice.parts }) : emptyText}
      </p>
      {notice.text && <p className="mt-2 whitespace-pre-wrap text-muted-foreground">{notice.text}</p>}
    </div>
  )
}
