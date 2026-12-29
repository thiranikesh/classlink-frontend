import * as Yup from 'yup'
import { requiredText } from './common'

export const MAX_MESSAGE = 1000

export const messageSchema = Yup.object({ text: requiredText(MAX_MESSAGE) })
