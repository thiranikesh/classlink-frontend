import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import FormDialog from '@/components/common/FormDialog'
import FormField from '@/components/common/FormField'
import Notice from '@/components/common/Notice'
import { useSaveClass } from '@/hooks/useClasses'
import { useStaff } from '@/hooks/useStaff'
import { showFormError } from '@/lib/errors'
import { classSchema } from '@/validation/classSchemas'
import { today } from '@/validation/studentSchemas'
import { GRADES } from './grades'

export default function ClassDialog({ tuitionClass, onSaved, onClose }) {
  const { t } = useTranslation()
  const { mutateAsync: save } = useSaveClass()
  const { data: teachers } = useStaff({ role: 'TEACHER', size: 100 })
  const isNew = !tuitionClass.id
  const isOpen = tuitionClass.status !== 'INACTIVE'

  const active = teachers?.items.filter((person) => person.status === 'ACTIVE' && person.id !== tuitionClass.teacherId) ?? []
  // The current teacher stays in the list, even when their account is no longer active.
  const choices = isNew ? active : [{ id: tuitionClass.teacherId, fullName: tuitionClass.teacherName }, ...active]

  const submit = async ({ active: open, ...values }, helpers) => {
    helpers.setStatus(null)
    try {
      const saved = await save({
        ...values,
        id: tuitionClass.id,
        version: tuitionClass.version,
        grade: Number(values.grade),
        teacherId: Number(values.teacherId),
        monthlyFee: Number(values.monthlyFee),
        capacity: Number(values.capacity),
        status: open ? 'ACTIVE' : 'INACTIVE',
      })
      toast.success(t(isNew ? 'classes.added' : 'common.saved'))
      onSaved?.(saved)
      onClose()
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  return (
    <FormDialog
      title={t(isNew ? 'classes.add' : 'classes.edit')}
      description={t(isNew ? 'classes.addText' : 'classes.editText')}
      initialValues={{
        name: tuitionClass.name ?? '',
        subject: tuitionClass.subject ?? '',
        grade: tuitionClass.grade ? String(tuitionClass.grade) : '',
        medium: tuitionClass.medium ?? 'SINHALA',
        teacherId: tuitionClass.teacherId ? String(tuitionClass.teacherId) : '',
        monthlyFee: tuitionClass.monthlyFee ?? '',
        capacity: tuitionClass.capacity ?? '',
        startDate: tuitionClass.startDate ?? today(),
        active: isOpen,
      }}
      schema={classSchema}
      onSubmit={submit}
      onClose={onClose}
      submitLabel={t(isNew ? 'classes.add' : 'common.save')}
    >
      {({ values }) => (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField name="name" label={t('classes.name')} className="sm:col-span-2" />
            <FormField name="subject" label={t('fields.subject')} />
            <FormField
              name="grade"
              label={t('fields.grade')}
              as="select"
              options={GRADES.map((grade) => ({ value: grade, label: t('students.gradeNumber', { grade }) }))}
            />
            <FormField
              name="medium"
              label={t('fields.medium')}
              as="select"
              options={['SINHALA', 'ENGLISH'].map((value) => ({ value, label: t(`classes.mediums.${value}`) }))}
            />
            <FormField
              name="teacherId"
              label={t('fields.teacher')}
              as="select"
              options={choices.map((person) => ({ value: String(person.id), label: person.fullName }))}
              hint={teachers && !choices.length ? t('classes.noTeachers') : undefined}
            />
            <FormField name="monthlyFee" label={t('classes.feeLabel')} type="number" min={0} step="0.01" inputMode="decimal" />
            <FormField name="capacity" label={t('classes.capacityLabel')} type="number" min={1} inputMode="numeric" />
            <FormField name="startDate" label={t('fields.startDate')} type="date" hint={t('classes.startDateHint')} className="sm:col-span-2" />
          </div>
          {!isNew && <FormField name="active" label={t('classes.active')} as="switch" />}
          {isOpen && !values.active && <Notice>{t('classes.activeHint')}</Notice>}
        </>
      )}
    </FormDialog>
  )
}
