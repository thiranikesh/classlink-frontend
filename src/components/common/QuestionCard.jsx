import { Check, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

/** A question with its correct answer. In a review, it also has the student's choice, which is null when there was none. It says "your answer", unless it is for the teacher. */
export default function QuestionCard({ number, question, forTeacher = false, children }) {
  const { t } = useTranslation()
  const { text, options, correctOption, marks, explanation, choice } = question
  return (
    <li className="rounded-2xl border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 font-medium wrap-anywhere whitespace-pre-line">
          <span className="text-muted-foreground tabular-nums">{number}.</span> {text}
        </p>
        <div className="flex shrink-0 items-center gap-1">{children}</div>
      </div>
      <ul className="mt-3 space-y-1.5 text-sm">
        {options.map((option, i) => {
          const isCorrect = i === correctOption
          const isWrongChoice = i === choice && !isCorrect
          const note = isCorrect ? (choice === i ? 'yourCorrectAnswer' : 'correctAnswer') : isWrongChoice ? (forTeacher ? 'studentAnswer' : 'yourAnswer') : null
          const Icon = isCorrect ? Check : X
          return (
            <li key={i} className={cn('flex items-start gap-2 rounded-lg border px-3 py-2', isCorrect && 'border-success/30 bg-success/10', isWrongChoice && 'border-destructive/30 bg-destructive/5')}>
              <span className="min-w-0 flex-1 wrap-anywhere">{option}</span>
              {note && (
                <span className={cn('flex shrink-0 items-center gap-1 text-xs font-medium', isCorrect ? 'text-success' : 'text-destructive')}>
                  <Icon className="size-3.5" aria-hidden />
                  {t(`tests.${note}`)}
                </span>
              )}
            </li>
          )
        })}
      </ul>
      {choice === null && <p className="mt-2 text-sm font-medium text-destructive">{t('tests.notAnswered')}</p>}
      {explanation && (
        <p className="mt-3 text-sm wrap-anywhere whitespace-pre-line text-muted-foreground">
          <span className="font-medium text-foreground">{t('tests.explanation')}: </span>
          {explanation}
        </p>
      )}
      <p className="mt-2 text-xs text-muted-foreground">{t('tests.marksEach', { marks })}</p>
    </li>
  )
}
