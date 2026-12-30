import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import FormDialog from '@/components/common/FormDialog'
import FormField from '@/components/common/FormField'
import Notice from '@/components/common/Notice'
import { useSaveTest, useSuggestQuestions } from '@/hooks/useOnlineTests'
import { showFormError } from '@/lib/errors'
import { aiSchema, MAX_AI_QUESTIONS, MAX_QUESTIONS } from '@/validation/testSchemas'

/**
 * Lets the AI write questions about a topic and adds them to the draft, or replaces the question at the given position.
 * The page keeps the choices, so that the next question can be asked for with the same topic.
 */
export default function AiQuestionsDialog({ test, questions, index, choices, onChoices, onClose }) {
  const { t, i18n } = useTranslation()
  const { mutateAsync: suggest } = useSuggestQuestions()
  const { mutateAsync: save } = useSaveTest()
  const replaced = questions[index]
  const most = replaced ? 1 : Math.min(MAX_AI_QUESTIONS, MAX_QUESTIONS - questions.length)

  const submit = async (values, helpers) => {
    helpers.setStatus(null)
    const { topic, language, difficulty } = values
    const marks = Number(values.marks)
    onChoices({ topic, language, difficulty, marks })
    try {
      const suggested = await suggest({ id: test.id, topic, language, difficulty, count: Number(values.count) })
      const written = suggested.questions.map((question) => ({ ...question, marks }))
      await save({ ...test, questions: replaced ? questions.with(index, written[0]) : [...questions, ...written] })
      toast.success(replaced ? t('tests.aiReplaced') : t('tests.aiAdded', { questions: written.length }))
      onClose()
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  return (
    <FormDialog
      title={replaced ? t('tests.aiReplaceTitle', { number: index + 1 }) : t('tests.aiWrite')}
      description={t('tests.aiText')}
      initialValues={{ topic: '', language: i18n.language === 'si' ? 'SINHALA' : 'ENGLISH', difficulty: 'MEDIUM', ...choices, count: most, marks: replaced?.marks ?? choices?.marks ?? 1 }}
      schema={aiSchema(most)}
      onSubmit={submit}
      onClose={onClose}
      submitLabel={({ isSubmitting }) => t(isSubmitting ? 'tests.aiWriting' : replaced ? 'tests.aiReplace' : 'tests.aiWrite')}
    >
      <FormField name="topic" label={t('tests.topic')} hint={t('tests.topicHint')} maxLength={200} autoComplete="off" />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField name="language" label={t('common.language')} as="select" options={['SINHALA', 'ENGLISH'].map((value) => ({ value, label: t(`classes.mediums.${value}`) }))} />
        <FormField name="difficulty" label={t('tests.difficulty')} as="select" options={['EASY', 'MEDIUM', 'HARD'].map((value) => ({ value, label: t(`tests.difficulties.${value}`) }))} />
        {!replaced && <FormField name="count" label={t('tests.howMany')} type="number" min={1} max={most} inputMode="numeric" />}
        <FormField name="marks" label={t('tests.marksForEach')} type="number" min={1} max={20} inputMode="numeric" />
      </div>
      <Notice>{t('tests.aiWarning')}</Notice>
    </FormDialog>
  )
}
