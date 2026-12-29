import { useCallback, useEffect, useRef, useState } from 'react'
import { saveAnswer } from '@/api/testApi'

const RETRY_AFTER = 5000

/**
 * Saves each answer as soon as it is chosen, one at a time, so an older choice can never replace a newer one.
 * After a lost connection it keeps trying. The state is saved, saving or failed.
 */
export function useAnswerSaving(testId, onOver) {
  const [state, setState] = useState('saved')
  const unsaved = useRef(new Map())
  const running = useRef(null)
  const retry = useRef(null)

  /** Sends everything that is not saved yet, and fails when an answer could not be saved. */
  const flush = useCallback(() => {
    const send = async () => {
      while (unsaved.current.size) {
        const [questionId, choice] = unsaved.current.entries().next().value
        setState('saving')
        try {
          await saveAnswer({ id: testId, questionId, choice })
        } catch (error) {
          setState('failed')
          throw error
        }
        // It may have been changed again while it was being sent.
        if (unsaved.current.get(questionId) === choice) unsaved.current.delete(questionId)
      }
      setState('saved')
    }
    clearTimeout(retry.current)
    running.current ??= send().finally(() => {
      running.current = null
    })
    return running.current
  }, [testId])

  const save = (questionId, choice) => {
    unsaved.current.set(questionId, choice)
    const attempt = () =>
      flush().catch((error) => {
        if (error.code === 'TEST_OVER') onOver()
        else {
          clearTimeout(retry.current)
          retry.current = setTimeout(attempt, RETRY_AFTER)
        }
      })
    attempt()
  }

  useEffect(() => () => clearTimeout(retry.current), [])
  useEffect(() => {
    if (state === 'saved') return undefined
    const warn = (event) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [state])

  return { state, save, flush }
}
