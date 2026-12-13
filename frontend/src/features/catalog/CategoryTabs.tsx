import { Link } from 'react-router'
import type { Category } from '../../api/types'
import styles from '../../pages/catalog.module.css'

type CategoryTabsProps = {
  items: Category[]
  currentId: string | null
  hrefFor: (categoryId: string | null) => string
}

export function CategoryTabs({ items, currentId, hrefFor }: CategoryTabsProps) {
  if (items.length === 0) return null

  return (
    <nav className={`cats ${styles.tabs}`} aria-label="Вид услуги">
      <Link
        className={currentId === null ? `cat ${styles.tabActive}` : 'cat'}
        to={hrefFor(null)}
        aria-current={currentId === null ? 'page' : undefined}
      >
        Все
      </Link>
      {items.map((item) => {
        const active = item.id === currentId
        return (
          <Link
            key={item.id}
            className={active ? `cat ${styles.tabActive}` : 'cat'}
            to={hrefFor(item.id)}
            aria-current={active ? 'page' : undefined}
          >
            {item.name}
          </Link>
        )
      })}
    </nav>
  )
}
