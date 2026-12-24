import { CloudAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { errorMessage } from '@/lib/errors'
import EmptyState from './EmptyState'

export default function ErrorState({ error, onRetry }) {
  const { t } = useTranslation()
  return (
    <div role="alert">
      <EmptyState icon={CloudAlert} title={t('common.loadFailed')} description={errorMessage(error, t)}>
        <Button variant="outline" onClick={onRetry}>
          {t('common.tryAgain')}
        </Button>
      </EmptyState>
    </div>
  )
}
