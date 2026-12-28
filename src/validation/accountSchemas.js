import * as Yup from 'yup'
import { email, mobile, oneTimeCode, requiredText } from './common'

export const loginSchema = Yup.object({
  username: requiredText(190),
  password: Yup.string().required('validation.required'),
})

export const passwordCodeSchema = Yup.object({ username: requiredText(190) })

export const setPasswordSchema = Yup.object({
  code: oneTimeCode,
  newPassword: Yup.string().required('validation.required').min(8, 'validation.passwordShort').max(72, 'validation.tooLong'),
  confirmPassword: Yup.string()
    .required('validation.required')
    .oneOf([Yup.ref('newPassword')], 'validation.passwordMatch'),
})

export const staffSchema = Yup.object({
  fullName: requiredText(150),
  email,
  mobile,
  role: Yup.string().required('validation.required'),
})
