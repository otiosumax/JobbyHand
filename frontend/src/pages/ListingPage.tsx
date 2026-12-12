import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ApiError } from '../api/client'
import type { ListingDetail } from '../api/types'
import { GoLink } from '../components/ui/GoLink'
import { PricePanel } from '../features/listing/PricePanel'
import { useListing } from '../features/listings/queries'
import { daysSince, formatDateTime, rub } from '../lib/format'
import { usePageMeta } from '../lib/usePageMeta'
import styles from './listing.module.css'

function backUrl() {
  try {
    return sessionStorage.getItem('catalog:lastUrl') ?? '/'
  } catch {
    return '/'
  }
}

function jsonLd(listing: ListingDetail) {
  const node: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: listing.title,
    provider: { '@type': 'Person', name: listing.specialistName },
    areaServed: listing.city,
  }
  if (listing.description) node.description = listing.description
  if (listing.price !== null) {
    node.offers = { '@type': 'Offer', price: listing.price, priceCurrency: 'RUB' }
  }
  if (listing.rating !== null && listing.reviewsCount !== null) {
    node.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: listing.rating,
      reviewCount: listing.reviewsCount,
    }
  }
  return node
}

function GoneState() {
  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, follow'
    document.head.append(meta)
    return () => meta.remove()
  }, [])

  return (
    <div className={`container ${styles.statePage}`}>
      <h1 className={styles.stateTitle}>Объявление снято</h1>
      <div className={`state-well ${styles.stateWell}`}>
        <p>Мастер убрал его с площадки или оно устарело. Остальные ждут в смете.</p>
        <Link className="btn btn-secondary" to={backUrl()}>
          К смете
        </Link>
      </div>
    </div>
  )
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className={`container ${styles.statePage}`}>
      <h1 className={styles.stateTitle}>Каталог не ответил</h1>
      <div className={`state-well ${styles.stateWell}`}>
        <p>Не удалось загрузить объявление. Попробуйте ещё раз.</p>
        <button className="btn btn-secondary" type="button" onClick={onRetry}>
          Повторить
        </button>
      </div>
    </div>
  )
}

function LoadingState() {
  return (
    <div className={`container ${styles.page}`}>
      <h1 className="visually-hidden">Загрузка объявления</h1>
      <div className={styles.layout} role="status">
        <div className={styles.head}>
          <span className={styles.skeletonTitle} />
          <span className={`${styles.skeletonLine} ${styles.skeletonLineShort}`} />
        </div>
        <div className={styles.panelCol}>
          <div className={styles.skeletonPanel}>
            <span className={styles.skeletonPanelBarTall} />
            <span className={styles.skeletonPanelBar} />
            <span className={styles.skeletonPanelBar} />
            <span className={styles.skeletonPanelBarTall} />
          </div>
        </div>
        <div className={styles.body}>
          <span className={styles.skeletonLine} />
          <span className={styles.skeletonLine} />
          <span className={`${styles.skeletonLine} ${styles.skeletonLineShort}`} />
        </div>
      </div>
    </div>
  )
}

export function ListingPage() {
  const { id: rawId } = useParams()
  const id = Number(rawId)
  const validId = Number.isInteger(id) && id > 0
  const { data, isPending, isError, error, refetch } = useListing(validId ? id : 0)

  const gone = isError && error instanceof ApiError && (error.status === 404 || error.status === 410)

  usePageMeta(
    gone || !validId
      ? 'Объявление снято | JobbyHand'
      : data
        ? `${data.title}, ${data.specialistName} | JobbyHand`
        : 'Объявление | JobbyHand',
    data?.description ?? undefined,
  )

  useEffect(() => {
    if (!data) return
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.id = 'listing-jsonld'
    script.textContent = JSON.stringify(jsonLd(data))
    document.head.append(script)
    return () => script.remove()
  }, [data])

  const panelRef = useRef<HTMLDivElement>(null)
  const [panelVisible, setPanelVisible] = useState(true)
  const [footerVisible, setFooterVisible] = useState(false)

  useEffect(() => {
    const node = panelRef.current
    if (!node || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0]
      if (entry) setPanelVisible(entry.isIntersecting)
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [data])

  useEffect(() => {
    const footer = document.querySelector('footer')
    if (!footer || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0]
      if (entry) setFooterVisible(entry.isIntersecting)
    })
    observer.observe(footer)
    return () => observer.disconnect()
  }, [])

  if (!validId || gone) return <GoneState />
  if (isPending) return <LoadingState />
  if (isError || !data) return <ErrorState onRetry={() => void refetch()} />

  return (
    <div className={`container ${styles.page}`}>
      <Link className={styles.back} to={backUrl()}>
        Все объявления
      </Link>

      <div className={styles.layout}>
        <div className={styles.head}>
          <h1 className={styles.title}>{data.title}</h1>
          <p className={styles.master}>
            {data.specialistName}, {data.categoryName}
          </p>
        </div>

        <div className={styles.panelCol} ref={panelRef}>
          <PricePanel listing={data} />
        </div>

        <div className={styles.body}>
          {data.description ? (
            <p className={styles.description}>{data.description}</p>
          ) : (
            <p className={styles.descriptionEmpty}>
              Мастер не добавил описание, подробности на площадке.
            </p>
          )}

          <dl className={styles.facts}>
            <div className={styles.factsRow}>
              <dt>Категория</dt>
              <dd>{data.categoryName}</dd>
            </div>
            <div className={styles.factsRow}>
              <dt>Город</dt>
              <dd>{data.city}</dd>
            </div>
            <div className={styles.factsRow}>
              <dt>Обновлено</dt>
              <dd>{formatDateTime(data.updatedAt)}</dd>
            </div>
          </dl>

          <div className={styles.how}>
            <h2>Как это работает</h2>
            <ol>
              <li>Собрали объявления с трёх площадок.</li>
              <li>Цену и условия задаёт площадка.</li>
              <li>Заказ и оплата на площадке.</li>
            </ol>
          </div>

          {daysSince(data.updatedAt) >= 30 ? (
            <p className={styles.staleWide}>
              Объявление не обновлялось с {formatDateTime(data.updatedAt)}. Цена и доступность
              могли измениться.
            </p>
          ) : null}
        </div>
      </div>

      {!panelVisible && !footerVisible ? (
        <div className={styles.bottomBar}>
          <span className={styles.barPrice}>
            {data.price !== null ? rub(data.price) : 'Без цены'}
          </span>
          <GoLink id={data.id} source={data.source} className="btn btn-primary" label="Открыть" />
        </div>
      ) : null}
    </div>
  )
}
