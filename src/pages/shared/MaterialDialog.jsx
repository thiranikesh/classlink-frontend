import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import FileField from '@/components/common/FileField'
import FormDialog from '@/components/common/FormDialog'
import FormField from '@/components/common/FormField'
import { Button } from '@/components/ui/button'
import { useSaveMaterial } from '@/hooks/useMaterials'
import { showFormError } from '@/lib/errors'
import { FILE_TYPES, materialSchema } from '@/validation/materialSchemas'

/** Adds a file or link to a class, or changes the texts of one already added. */
export default function MaterialDialog({ classId, material, onClose }) {
  const { t } = useTranslation()
  const { mutateAsync: save } = useSaveMaterial()
  const isNew = !material.id

  const submit = async ({ title, topic, description, source, file, link }, helpers) => {
    helpers.setStatus(null)
    const texts = { title, topic, description }
    try {
      await save(isNew ? { classId, ...texts, ...(source === 'FILE' ? { file } : { link: link.trim() }) } : { id: material.id, version: material.version, ...texts })
      toast.success(t(isNew ? 'materials.added' : 'common.saved'))
      onClose()
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  return (
    <FormDialog
      title={t(isNew ? 'materials.add' : 'materials.edit')}
      description={t(isNew ? 'materials.addText' : 'materials.editText')}
      initialValues={{
        title: material.title ?? '',
        topic: material.topic ?? '',
        description: material.description ?? '',
        ...(isNew && { source: 'FILE', file: null, link: '' }),
      }}
      schema={materialSchema}
      onSubmit={submit}
      onClose={onClose}
      submitLabel={t(isNew ? 'materials.add' : 'common.save')}
    >
      {({ values, setFieldValue }) => (
        <>
          {isNew && (
            <>
              <div role="group" aria-label={t('materials.source')} className="grid grid-cols-2 gap-2">
                {['FILE', 'LINK'].map((source) => (
                  <Button key={source} type="button" variant={values.source === source ? 'default' : 'outline'} aria-pressed={values.source === source} onClick={() => setFieldValue('source', source)}>
                    {t(`materials.sources.${source}`)}
                  </Button>
                ))}
              </div>
              {values.source === 'FILE' ? (
                <FileField
                  name="file"
                  label={t('materials.file')}
                  hint={t('materials.fileHint')}
                  accept={FILE_TYPES.join()}
                  onPick={({ name }) => !values.title && setFieldValue('title', name.replace(/\.[^.]+$/, '').slice(0, 150))}
                />
              ) : (
                <FormField name="link" label={t('materials.link')} hint={t('materials.linkHint')} type="url" inputMode="url" placeholder="https://" />
              )}
            </>
          )}
          <FormField name="title" label={t('materials.title')} />
          <FormField name="topic" label={t('materials.topic')} hint={t('materials.topicHint')} />
          <FormField name="description" label={t('materials.description')} as="textarea" rows={3} />
        </>
      )}
    </FormDialog>
  )
}
