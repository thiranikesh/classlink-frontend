import * as Yup from 'yup'
import { requiredText } from './common'

const MAX_BYTES = 20 * 1024 * 1024
export const FILE_TYPES = ['.pdf', '.docx', '.pptx', '.png', '.jpg', '.jpeg']

const text = (max) => Yup.string().trim().max(max, 'validation.tooLong')

const isWebAddress = (value) => {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

/** The source is FILE or LINK. It is missing when a saved material is edited. */
export const materialSchema = Yup.object({
  title: requiredText(150),
  topic: text(100),
  description: text(1000),
  file: Yup.mixed().nullable().when('source', {
    is: 'FILE',
    then: (schema) =>
      schema
        .required('validation.chooseFile')
        .test('type', 'validation.fileType', (file) => !file || FILE_TYPES.some((ending) => file.name.toLowerCase().endsWith(ending)))
        .test('size', 'validation.fileSize', (file) => !file || file.size <= MAX_BYTES),
  }),
  link: text(1000).when('source', {
    is: 'LINK',
    then: (schema) => schema.required('validation.required').test('link', 'validation.link', (value) => !value || isWebAddress(value)),
  }),
})
