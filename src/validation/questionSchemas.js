import * as Yup from 'yup'
import { requiredText } from './common'

export const MAX_QUESTION = 500

export const askSchema = Yup.object({ question: requiredText(MAX_QUESTION) })
export const answerSchema = Yup.object({ correction: requiredText(2000) })
