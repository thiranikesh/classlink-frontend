import { Check, CloudAlert, Clock, LoaderCircle } from 'lucide-react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import FormDialog from '@/components/common/FormDialog'
import Notice from '@/components/common/Notice'
import { Button } from '@/components/ui/button'
import { useAnswerSaving } from '@/hooks/useAnswerSaving'
import { useSubmitTest } from '@/hooks/useOnlineTests'
import { showFormError } from '@/lib/errors'
import { formatCountdown } from '@/lib/onlineTests'
import { cn } from '@/lib/utils'

const SAVING = {
  saved: { icon: Check, text: 'tests.answersSaved' },
  saving: { icon: LoaderCircle, text: 'tests.answersSaving' },
  failed: { icon: CloudAlert, text: 'tests.answersFailed' },
}
const LAST_MINUTES = 120

/** Counts down from the seconds the server gave, so a wrong clock on the phone does not matter. */
function useCountdown(seconds, onEnd) {
  const [endsAt] = useState(() => Date.now() + seconds * 1000)
  const [left, setLeft] = useState(seconds)
  const end = useEffectEvent(onEnd)
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))
      setLeft(now)
      if (now === 0) {
        clearInterval(timer)
        end()
      }
    }, 500)
    return () => clearInterval(timer)
  }, [endsAt])
  return left
}

function Question({ number, question, choice, onChoose }) {
  const { t } = useTranslation()
  return (
    <li>
      <fieldset className="rounded-2xl border bg-card p-4 shadow-sm">
        <legend className="float-left mb-3 w-full font-medium wrap-anywhere whitespace-pre-line">
          <span className="text-muted-foreground tabular-nums">{number}.</span> {question.text}
          <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{t('tests.marksEach', { marks: question.marks })}</span>
        </legend>
        <div className="clear-both space-y-2">
          {question.options.map((option, i) => (
            <label key={i} className={cn('flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-2.5 text-sm hover:bg-accent has-focus-visible:ring-2 has-focus-visible:ring-ring', choice === i && 'border-primary bg-accent')}>
              <input type="radio" name={`question-${question.id}`} checked={choice === i} onChange={() => onChoose(i)} className="mt-0.5 size-4.5 shrink-0 accent-primary" />
              <span className="min-w-0 wrap-anywhere">{option}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </li>
  )
}

/** The questions while the time runs. The server keeps the time too, and refuses answers after the end. */
export default function TestPaper({ paper, onFinish }) {
  const { t } = useTranslation()
  const { id, title, className, secondsLeft, questions } = paper
  const [choices, setChoices] = useState(() => Object.fromEntries(questions.map((question) => [question.id, question.choice])))
  const [submitting, setSubmitting] = useState(false)
  const { mutateAsync: submitTest } = useSubmitTest()
  const over = useRef(false)

  const finish = (result) => {
    if (over.current) return
    over.current = true
    window.scrollTo(0, 0)
    onFinish(result)
  }
  const { state, save, flush } = useAnswerSaving(id, () => finish({ timeUp: true, unsaved: true }))
  const left = useCountdown(secondsLeft, async () => {
    const unsaved = await flush().then(() => false, () => true)
    // The server ends the test at this moment even if this does not arrive.
    submitTest(id).catch(() => {})
    finish({ timeUp: true, unsaved })
  })
  const isOver = left === 0
  const unanswered = questions.filter((question) => choices[question.id] === null).length

  const choose = (questionId, choice) => {
    setChoices((current) => ({ ...current, [questionId]: choice }))
    save(questionId, choice)
  }
  const handIn = async (_, helpers) => {
    helpers.setStatus(null)
    try {
      await flush()
      await submitTest(id)
      finish({ timeUp: false, unsaved: false })
    } catch (error) {
      if (error.code === 'TEST_OVER') finish({ timeUp: true, unsaved: true })
      else showFormError(error, helpers, t)
    }
  }
  const { icon: Icon, text } = SAVING[state]
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight wrap-anywhere">{title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{className}</p>
      <div className="sticky top-16 z-20 -mx-4 my-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b bg-background/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border">
        <p role="timer" aria-label={t('tests.timeLeft')} className={cn('flex items-center gap-2 text-xl font-semibold tabular-nums', left <= LAST_MINUTES && 'text-destructive')}>
          <Clock className="size-5" aria-hidden />
          {formatCountdown(left)}
        </p>
        <p className="text-sm tabular-nums">{t('tests.answered', { done: questions.length - unanswered, all: questions.length })}</p>
        <p role="status" className={cn('flex w-full items-center gap-1.5 text-xs text-muted-foreground', state === 'failed' && 'font-medium text-destructive')}>
          <Icon className={cn('size-3.5', state === 'saving' && 'animate-spin')} aria-hidden />
          {t(text)}
        </p>
      </div>
      <fieldset disabled={isOver}>
        <ol className="space-y-3">
          {questions.map((question, i) => (
            <Question key={question.id} number={i + 1} question={question} choice={choices[question.id]} onChoose={(choice) => choose(question.id, choice)} />
          ))}
        </ol>
        <Button size="lg" className="mt-5 w-full sm:w-auto" onClick={() => setSubmitting(true)}>
          {t('tests.handIn')}
        </Button>
      </fieldset>
      {submitting && (
        <FormDialog title={t('tests.handIn')} description={t('tests.handInText')} initialValues={{}} onSubmit={handIn} onClose={() => setSubmitting(false)} submitLabel={t('tests.handIn')} closeLabel={t('tests.goBack')}>
          {unanswered > 0 && <Notice>{t('tests.unanswered', { questions: unanswered })}</Notice>}
        </FormDialog>
      )}
    </>
  )
}
