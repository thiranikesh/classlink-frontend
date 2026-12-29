import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import FormDialog from '@/components/common/FormDialog'
import FormField from '@/components/common/FormField'
import { useSaveExam } from '@/hooks/useExams'
import { showFormError } from '@/lib/errors'
import { examSchema } from '@/validation/examSchemas'
import { today } from '@/validation/studentSchemas'

/** Gives the saved exam to onSaved, when there is one. */
export default function ExamDialog({ classId, exam, onSaved, onClose }) {
  const { t } = useTranslation()
  const { mutateAsync: save } = useSaveExam()
  const isNew = !exam.id

  const submit = async (values, helpers) => {
    helpers.setStatus(null)
    try {
      const saved = await save({ ...values, totalMarks: Number(values.totalMarks), id: exam.id, version: exam.version, classId: isNew ? classId : undefined })
      toast.success(t(isNew ? 'exams.added' : 'common.saved'))
      onClose()
      onSaved?.(saved)
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  return (
    <FormDialog
      title={t(isNew ? 'exams.add' : 'exams.edit')}
      description={t('exams.dialogText')}
      initialValues={{ title: exam.title ?? '', examDate: exam.examDate ?? today(), totalMarks: exam.totalMarks ?? 100 }}
      schema={examSchema}
      onSubmit={submit}
      onClose={onClose}
      submitLabel={t(isNew ? 'exams.add' : 'common.save')}
    >
      <FormField name="title" label={t('exams.title')} />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField name="examDate" label={t('exams.date')} type="date" />
        <FormField name="totalMarks" label={t('exams.total')} type="number" min={1} max={1000} inputMode="numeric" />
      </div>
    </FormDialog>
  )
}
