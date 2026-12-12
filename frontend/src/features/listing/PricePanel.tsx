import type { ListingDetail } from '../../api/types'
import {
  decimal,
  daysSince,
  formatUpdated,
  openLabel,
  reviewsWord,
  rub,
  SOURCE_NAME,
  UNIT_NAME,
} from '../../lib/format'
import { GoLink } from '../../components/ui/GoLink'

type PricePanelProps = {
  listing: ListingDetail
}

export function PricePanel({ listing }: PricePanelProps) {
  const { price, priceUnit, rating, reviewsCount, source, updatedAt } = listing
  const stale = daysSince(updatedAt) >= 14

  return (
    <div className="price-panel">
      <div className="pp-head">
        {price !== null ? (
          <>
            <p className="pp-price">{rub(price)}</p>
            {priceUnit ? <p className="pp-unit">{UNIT_NAME[priceUnit]}</p> : null}
          </>
        ) : (
          <p className="pp-no-price">Цена не указана</p>
        )}
      </div>

      <div className="pp-facts">
        <div>
          <p className="pp-rating">{rating !== null ? decimal(rating) : 'Без оценки'}</p>
          <p className="pp-note">
            {reviewsCount !== null
              ? `${reviewsCount} ${reviewsWord(reviewsCount)}`
              : 'отзывов нет'}
          </p>
        </div>
        <p className="pp-source">{SOURCE_NAME[source]}</p>
      </div>

      <GoLink
        id={listing.id}
        source={source}
        className="btn btn-primary"
        label={openLabel(source)}
      />

      <p className="pp-note">Откроется в новой вкладке. Цену и условия задаёт площадка.</p>

      {stale ? (
        <p className="pp-stale">Обновлено {formatUpdated(updatedAt)}, цена могла измениться</p>
      ) : null}
    </div>
  )
}
