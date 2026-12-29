import { Bot, Flag, GraduationCap, TriangleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatDateTime } from '@/lib/format'

/** A question to the AI with its answer. The teacher's correction comes first, because it counts more. */
export default function AnswerCard({ item, children }) {
  const { t } = useTranslation()
  const { question, kind, answer, reported, correction, studentName, studentNo, createdAt } = item
  return (
    <li className="space-y-3 rounded-2xl border bg-card p-4 shadow-sm">
      <div>
        <p className="font-medium wrap-anywhere whitespace-pre-line">{question}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{[studentName && `${studentName} (${studentNo})`, formatDateTime(createdAt)].filter(Boolean).join(' · ')}</p>
      </div>
      {correction && (
        <div className="rounded-lg border border-success/30 bg-success/10 px-3.5 py-3 text-sm">
          <p className="mb-1 flex items-center gap-1.5 font-medium text-success">
            <GraduationCap className="size-4" aria-hidden />
            {t('questions.correction')}
          </p>
          <p className="wrap-anywhere whitespace-pre-line">{correction}</p>
        </div>
      )}
      <div className="rounded-lg bg-muted px-3.5 py-3 text-sm">
        <p className="mb-1 flex items-center gap-1.5 font-medium">
          <Bot className="size-4 text-primary" aria-hidden />
          {t('questions.aiAnswer')}
        </p>
        <p className="wrap-anywhere whitespace-pre-line">{answer ?? t(`questions.kinds.${kind}`)}</p>
        {answer && (
          <p className="mt-3 flex items-start gap-1.5 border-t pt-2 text-xs font-medium text-warning">
            <TriangleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
            {t(kind === 'UNSURE' ? 'questions.unsure' : 'questions.notFromMaterials')}
          </p>
        )}
      </div>
      {(reported || children) && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          {reported ? (
            <p className="flex items-center gap-1.5 text-xs font-medium text-destructive">
              <Flag className="size-3.5" aria-hidden />
              {t('questions.reported')}
            </p>
          ) : (
            <span />
          )}
          {children}
        </div>
      )}
    </li>
  )
}
