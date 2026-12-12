import { Link } from 'react-router'
import type { ListingSummary, Sort } from '../../api/types'
import { GoLink } from '../../components/ui/GoLink'
import {
  SOURCE_NAME,
  UNIT_NAME,
  decimal,
  reviewsWord,
  rub,
} from '../../lib/format'

type SortState = 'ascending' | 'descending' | 'none'

type ListingTableProps = {
  items: ListingSummary[]
  sort: Sort
  caption: string
  describedBy?: string
  onSortChange: (sort: Sort) => void
}

function Caret() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
      <path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

export function ListingTable({
  items,
  sort,
  caption,
  describedBy,
  onSortChange,
}: ListingTableProps) {
  const priceSort: SortState =
    sort === 'price_asc' ? 'ascending' : sort === 'price_desc' ? 'descending' : 'none'
  const ratingSort: SortState = sort === 'rating_desc' ? 'descending' : 'none'
  const priceActive = sort === 'price_asc' || sort === 'price_desc'

  return (
    <table className="ledger" aria-describedby={describedBy}>
      <caption className="visually-hidden">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Услуга</th>
          <th scope="col" className="th-price" aria-sort={priceSort}>
            <button
              type="button"
              className="sort"
              data-active={priceActive}
              data-dir={sort === 'price_desc' ? 'desc' : 'asc'}
              onClick={() => onSortChange(sort === 'price_asc' ? 'price_desc' : 'price_asc')}
            >
              Цена
              <Caret />
            </button>
          </th>
          <th scope="col" aria-sort={ratingSort}>
            <button
              type="button"
              className="sort"
              data-active={sort === 'rating_desc'}
              data-dir="desc"
              onClick={() => onSortChange('rating_desc')}
            >
              Рейтинг
              <Caret />
            </button>
          </th>
          <th scope="col">Площадка</th>
          <th scope="col">
            <span className="visually-hidden">Переход</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr key={item.id}>
            <td className="cell-service">
              <Link className="cell-title" to={`/listings/${item.id}`}>
                {item.title}
              </Link>
              <span className="cell-master">{item.specialistName}</span>
            </td>
            <td className="cell-price">
              {item.price === null ? (
                <span className="cell-empty">цена не указана</span>
              ) : (
                <>
                  <span className="price">{rub(item.price)}</span>
                  {item.priceUnit === null ? null : (
                    <span className="price-unit">{UNIT_NAME[item.priceUnit]}</span>
                  )}
                </>
              )}
            </td>
            <td className="cell-rating">
              {item.rating === null || item.reviewsCount === null ? (
                <span className="cell-empty">нет оценки</span>
              ) : (
                <>
                  <span className="rating">{decimal(item.rating)}</span>
                  <span className="rating-note">
                    {item.reviewsCount} {reviewsWord(item.reviewsCount)}
                  </span>
                </>
              )}
            </td>
            <td className="cell-source">
              <span className="source">{SOURCE_NAME[item.source]}</span>
            </td>
            <td className="cell-action">
              <GoLink id={item.id} source={item.source} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
