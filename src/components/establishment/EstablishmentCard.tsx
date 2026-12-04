import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { Establishment } from '@/types'
import { Icon } from '@/shared/icons/registry'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { priceLabel } from '@/lib/format'
import { whatsappUrl } from '@/lib/links'
import { useStartRoute } from './RouteSheet'
import { FavoriteButton } from './FavoriteButton'
import { Photo } from './Photo'
import { useEstablishmentInfo } from './useEstablishmentInfo'

type Variant = 'default' | 'compact' | 'horizontal'

function Meta({ est, withStatus = true }: { est: Establishment; withStatus?: boolean }) {
  const { t } = useTranslation()
  const info = useEstablishmentInfo(est)
  return (
    <div className="flex flex-col gap-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
      <div className="flex items-center gap-1.5">
        <Icon name="action_star" size={16} variant="filled" color="var(--accent-primary)" />
        <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
          {est.rating.toFixed(1)}
        </span>
        <span>({est.reviewCount} {t('common.reviews')})</span>
        <span>·</span>
        <span>{priceLabel(est.priceRange)}</span>
      </div>
      <div className="flex items-center gap-1.5 min-w-0">
        <Icon name="gps_pin" size={16} className="shrink-0" />
        <span className="truncate">
          {est.neighborhood}
          {info.distanceText ? ` · ${info.distanceText}` : ''}
        </span>
      </div>
      {withStatus && (
        <div className="flex items-center gap-1.5" style={{ color: info.open ? 'var(--success)' : 'var(--error)' }}>
          <Icon name="system_clock" size={16} className="shrink-0" />
          <span className="truncate">{info.statusText}</span>
        </div>
      )}
    </div>
  )
}

function StatusBadges({ est }: { est: Establishment }) {
  const { t } = useTranslation()
  const info = useEstablishmentInfo(est)
  return (
    <div className="flex flex-wrap gap-1.5">
      <Badge tone={info.open ? 'success' : 'error'} icon={info.open ? 'status_open' : 'status_closed'}>
        {info.open ? t('status.open') : t('status.closed')}
      </Badge>
      {est.verified && (
        <Badge tone="accent" icon="status_verified">
          {t('status.verified')}
        </Badge>
      )}
      {est.isNew && (
        <Badge tone="accent" icon="status_new">
          {t('status.new')}
        </Badge>
      )}
      {info.popular && (
        <Badge tone="accent" icon="status_trending">
          {t('status.popular')}
        </Badge>
      )}
    </div>
  )
}

export function EstablishmentCard({ est, variant = 'default' }: { est: Establishment; variant?: Variant }) {
  const { t } = useTranslation()
  const startRoute = useStartRoute()
  const to = `/establishment/${est.id}`

  if (variant === 'compact') {
    return (
      <Link to={to} className="card flex gap-3 h-[88px] items-stretch relative">
        <Photo seed={est.photos[0]} alt={est.name} w={200} h={200} className="w-[88px] h-[88px] object-cover shrink-0" />
        <div className="flex-1 py-2 pr-3 flex flex-col justify-center gap-1 min-w-0">
          <h3 className="font-display font-semibold truncate">{est.name}</h3>
          <Meta est={est} />
        </div>
      </Link>
    )
  }

  const cardBody = (
    <>
      <Link to={to} className="block relative">
        <Photo seed={est.photos[0]} alt={est.name} w={640} h={360} className="w-full aspect-video object-cover" />
        <div className="absolute top-3 left-3 right-14">
          <StatusBadges est={est} />
        </div>
      </Link>
      <div className="absolute top-3 right-3">
        <FavoriteButton estId={est.id} overlay />
      </div>
      <div className="p-4 flex flex-col gap-2">
        <Link to={to}>
          <h3 className="font-display font-semibold text-lg">{est.name}</h3>
        </Link>
        <Meta est={est} />
        {variant === 'default' && (
          <div className="flex flex-col gap-2 mt-2">
            <div className="grid grid-cols-2 gap-2">
              <Link to={to} className="btn-secondary h-11 text-sm">
                {t('common.view')}
              </Link>
              <a
                href={whatsappUrl(est.whatsapp, t('establishment.whatsappMessage', { name: est.name }))}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary h-11 text-sm"
              >
                <Icon name="action_whatsapp" size={18} />
                {t('common.whatsapp')}
              </a>
            </div>
            <Button iconLeft="action_route" onClick={() => startRoute(est)}>
              {t('common.directions')}
            </Button>
          </div>
        )}
      </div>
    </>
  )

  return (
    <article className={`card relative ${variant === 'horizontal' ? 'w-[280px] shrink-0 snap-start lg:w-auto' : ''}`}>{cardBody}</article>
  )
}
