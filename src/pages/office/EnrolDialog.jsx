import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import FormDialog from '@/components/common/FormDialog'
import FormField from '@/components/common/FormField'
import { useEnrol } from '@/hooks/useClasses'
import { showFormError } from '@/lib/errors'
import { enrolSchema } from '@/validation/classSchemas'
import { today } from '@/validation/studentSchemas'
import StudentField from './StudentField'

export default function EnrolDialog({ tuitionClass, onClose }) {
  const { t } = useTranslation()
  const { mutateAsync: enrol } = useEnrol()
  /** The choice that overlaps another class, until the user changes it or adds the student anyway (CLS-5). */
  const [overlap, setOverlap] = useState(null)
  const identity = ({ student, startDate }) => `${student?.id}|${startDate}`
  const earliest = [today(), tuitionClass.startDate].sort().at(-1)

  const submit = async (values, helpers) => {
    helpers.setStatus(null)
    try {
      await enrol({ classId: tuitionClass.id, studentId: values.student.id, startDate: values.startDate, allowOverlap: overlap === identity(values) })
      toast.success(t('classes.enrolled', { name: values.student.fullName }))
      onClose()
    } catch (error) {
      if (error.code === 'TIMETABLE_OVERLAP') setOverlap(identity(values))
      showFormError(error, helpers, t)
    }
  }
  return (
    <FormDialog
      title={t('classes.enrol')}
      description={t('classes.enrolText')}
      initialValues={{ student: null, startDate: earliest }}
      schema={enrolSchema}
      onSubmit={submit}
      onClose={onClose}
      submitLabel={({ values }) => t(overlap === identity(values) ? 'students.addAnyway' : 'classes.enrol')}
    >
      <StudentField />
      <FormField name="startDate" label={t('classes.startsFrom')} type="date" min={earliest} />
    </FormDialog>
  )
}
