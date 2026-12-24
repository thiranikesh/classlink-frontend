import { Compass } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import EmptyState from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  const { t } = useTranslation()
  return (
    <div className="my-auto pb-20">
      <EmptyState icon={Compass} title={t('notFound.title')} description={t('notFound.text')}>
        <Button asChild>
          <Link to="/">{t('common.home')}</Link>
        </Button>
      </EmptyState>
    </div>
  )
}
