import * as Yup from 'yup'

// Messages are translation keys. FormField translates them.
const digits = (value) => (value ?? '').replace(/[\s()-]/g, '')

export const requiredText = (max) =>
  Yup.string().trim().required('validation.required').max(max, 'validation.tooLong')

export const mobile = Yup.string()
  .required('validation.required')
  .test('mobile', 'validation.mobile', (value) => /^(0|\+?94)7\d{8}$/.test(digits(value)))

export const phone = Yup.string()
  .required('validation.required')
  .test('phone', 'validation.phone', (value) => /^(0|\+?94)[1-9]\d{8}$/.test(digits(value)))

export const email = Yup.string().trim().required('validation.required').email('validation.email').max(190, 'validation.tooLong')

export const oneTimeCode = Yup.string().required('validation.required').matches(/^\d{6}$/, 'validation.code')

export const wholeNumber = (min, max) =>
  Yup.number()
    .typeError('validation.number')
    .required('validation.required')
    .integer('validation.number')
    .min(min, 'validation.range')
    .max(max, 'validation.range')
