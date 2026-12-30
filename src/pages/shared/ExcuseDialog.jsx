import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import FormDialog from '@/components/common/FormDialog'
import FormField from '@/components/common/FormField'
import { useExcuse, useRemoveExcuse } from '@/hooks/useAttendance'
import { showFormError } from '@/lib/errors'
import { reasonSchema } from '@/validation/instituteSchemas'

/** Excuses one student from one class, before or after it, or takes the excuse back (ATT-9). */
export default function ExcuseDialog({ sessionId, student, className, onClose }) {
  const { t } = useTranslation()
  const { mutateAsync: excuse } = useExcuse()
  const { mutateAsync: remove } = useRemoveExcuse()
  const isExcused = student.status === 'EXCUSED'
  const title = t(isExcused ? 'attendance.removeExcuse' : 'attendance.excuse')
  const submit = async ({ reason }, helpers) => {
    helpers.setStatus(null)
    try {
      await (isExcused ? remove : excuse)({ sessionId, studentId: student.studentId, reason })
      toast.success(t('common.saved'))
      onClose()
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  return (
    <FormDialog title={title} description={`${student.studentName} · ${className}`} initialValues={{ reason: '' }} schema={reasonSchema} onSubmit={submit} onClose={onClose} submitLabel={title}>
      <p className="text-sm text-muted-foreground">{t(isExcused ? 'attendance.removeExcuseText' : 'attendance.excuseText')}</p>
      <FormField name="reason" label={t('fields.reason')} maxLength={300} />
    </FormDialog>
  )
}
