import { useTranslation } from 'react-i18next'
import { EmptyState } from '@/components/ui/EmptyState'
import { Page } from '@/components/layout/Page'

/** Centre de notifications. Vide pour l'instant : les notifications (réponse à un avis, avis approuvé…)
 * arriveront avec le backend et les phases admin/Pro. */
export function NotificationsPage() {
  const { t } = useTranslation()
  return (
    <Page className="max-w-[640px]">
      <h1 className="font-display font-bold text-3xl">{t('notifications.title')}</h1>
      <EmptyState icon="system_bell_off" title={t('notifications.emptyTitle')} description={t('notifications.emptyBody')} />
    </Page>
  )
}
