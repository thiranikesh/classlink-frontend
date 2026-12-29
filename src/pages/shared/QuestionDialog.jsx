import { useField } from 'formik'
import { Plus, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import FormDialog from '@/components/common/FormDialog'
import FormField from '@/components/common/FormField'
import { Button } from '@/components/ui/button'
import { useSaveTest } from '@/hooks/useOnlineTests'
import { showFormError } from '@/lib/errors'
import { MAX_OPTIONS, MIN_OPTIONS, questionSchema } from '@/validation/testSchemas'

const NEW_QUESTION = { text: '', options: ['', '', '', ''], correctOption: null, marks: 1, explanation: '' }

/** The answers, with a round button beside each to mark the correct one. */
function Options() {
  const { t } = useTranslation()
  const [{ value: options }, , { setValue: setOptions }] = useField('options')
  const [{ value: correct }, { touched, error }, { setValue: setCorrect }] = useField('correctOption')

  const remove = (index) => {
    setOptions(options.filter((_, i) => i !== index))
    if (correct === index) setCorrect(null)
    else if (correct > index) setCorrect(correct - 1)
  }
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">{t('tests.answers')}</legend>
      <p className="text-xs text-muted-foreground">{t('tests.answersHint')}</p>
      {options.map((_, i) => (
        <div key={i} className="flex items-start gap-2">
          <input
            type="radio"
            name="correctOption"
            aria-label={t('tests.isCorrect', { number: i + 1 })}
            checked={correct === i}
            onChange={() => setCorrect(i)}
            className="mt-2 size-5 shrink-0 cursor-pointer accent-primary"
          />
          <FormField name={`options.${i}`} label={t('tests.answerNumber', { number: i + 1 })} hideLabel placeholder={t('tests.answerNumber', { number: i + 1 })} maxLength={300} autoComplete="off" className="min-w-0 flex-1 space-y-1" />
          {options.length > MIN_OPTIONS && (
            <Button type="button" variant="ghost" size="icon" aria-label={t('tests.removeAnswer', { number: i + 1 })} onClick={() => remove(i)}>
              <X />
            </Button>
          )}
        </div>
      ))}
      {touched && error && (
        <p role="alert" className="text-xs font-medium text-destructive">
          {t(error)}
        </p>
      )}
      {options.length < MAX_OPTIONS && (
        <Button type="button" variant="outline" size="sm" onClick={() => setOptions([...options, ''])}>
          <Plus aria-hidden />
          {t('tests.addAnswer')}
        </Button>
      )}
    </fieldset>
  )
}

/** Adds a question, or changes the one at the given position. */
export default function QuestionDialog({ test, questions, index, onClose }) {
  const { t } = useTranslation()
  const { mutateAsync: save } = useSaveTest()
  const question = questions[index]

  const submit = async (values, helpers) => {
    helpers.setStatus(null)
    const { text, options, correctOption, marks, explanation } = values
    const changed = { text, options, correctOption, marks: Number(marks), explanation: explanation.trim() || null }
    try {
      await save({ ...test, questions: question ? questions.with(index, changed) : [...questions, changed] })
      toast.success(t(question ? 'common.saved' : 'tests.questionAdded'))
      onClose()
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  return (
    <FormDialog
      title={t(question ? 'tests.editQuestion' : 'tests.addQuestion')}
      description={test.title}
      initialValues={question ? { ...question, explanation: question.explanation ?? '' } : NEW_QUESTION}
      schema={questionSchema}
      onSubmit={submit}
      onClose={onClose}
      submitLabel={t(question ? 'common.save' : 'tests.addQuestion')}
    >
      <FormField name="text" label={t('tests.question')} as="textarea" maxLength={1000} />
      <Options />
      <FormField name="marks" label={t('exams.marks')} type="number" min={1} max={20} inputMode="numeric" />
      <FormField name="explanation" label={t('tests.explanationLabel')} hint={t('tests.explanationHint')} as="textarea" maxLength={1000} />
    </FormDialog>
  )
}
