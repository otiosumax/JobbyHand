import { Link } from 'react-router'
import styles from '../../pages/catalog.module.css'

type PaginationProps = {
  page: number
  totalPages: number
  hrefFor: (page: number) => string
  onNavigate: () => void
}

type PageItem = number | 'gap'

function pageItems(page: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  const visible = new Set<number>([1, totalPages, page - 1, page, page + 1])
  if (page <= 3) {
    visible.add(2)
    visible.add(3)
    visible.add(4)
  }
  if (page >= totalPages - 2) {
    visible.add(totalPages - 1)
    visible.add(totalPages - 2)
    visible.add(totalPages - 3)
  }

  const sorted = [...visible]
    .filter((value) => value >= 1 && value <= totalPages)
    .sort((a, b) => a - b)

  const result: PageItem[] = []
  let previous = 0
  for (const value of sorted) {
    if (previous > 0 && value - previous > 1) result.push('gap')
    result.push(value)
    previous = value
  }
  return result
}

export function Pagination({ page, totalPages, hrefFor, onNavigate }: PaginationProps) {
  if (totalPages <= 1) return null

  return (
    <nav className={styles.pagination} aria-label="Страницы каталога">
      <ol className={styles.pages}>
        {pageItems(page, totalPages).map((item, index) =>
          item === 'gap' ? (
            <li key={`gap-${index}`} className={styles.gap} aria-hidden="true">
              …
            </li>
          ) : (
            <li key={item}>
              <Link
                className={styles.pageLink}
                to={hrefFor(item)}
                aria-current={item === page ? 'page' : undefined}
                preventScrollReset
                onClick={onNavigate}
              >
                {item}
              </Link>
            </li>
          ),
        )}
      </ol>

      <div className={styles.mobile}>
        {page > 1 ? (
          <Link
            className={styles.step}
            to={hrefFor(page - 1)}
            preventScrollReset
            onClick={onNavigate}
          >
            Назад
          </Link>
        ) : (
          <span className={styles.stepDisabled}>Назад</span>
        )}
        <span className={styles.position}>
          {page} из {totalPages}
        </span>
        {page < totalPages ? (
          <Link
            className={styles.step}
            to={hrefFor(page + 1)}
            preventScrollReset
            onClick={onNavigate}
          >
            Вперёд
          </Link>
        ) : (
          <span className={styles.stepDisabled}>Вперёд</span>
        )}
      </div>
    </nav>
  )
}
