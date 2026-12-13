import { useEffect } from 'react'
import { Link } from 'react-router'
import { usePageMeta } from '../lib/usePageMeta'
import styles from './static.module.css'

export function NotFoundPage() {
  usePageMeta('Страницы нет | JobbyHand')

  useEffect(() => {
    const tag = document.createElement('meta')
    tag.name = 'robots'
    tag.content = 'noindex'
    document.head.append(tag)
    return () => {
      tag.remove()
    }
  }, [])

  return (
    <div className={styles.page}>
      <div className="container">
        <div className={styles.article}>
          <header className={styles.header}>
            <h1 className={styles.title}>Страницы нет</h1>
            <p className={styles.lead}>
              Возможно, объявление сняли, а ссылка осталась.
            </p>
          </header>

          <nav className={styles.links} aria-label="Куда перейти">
            <Link to="/">В каталог</Link>
            <Link to="/about-data">О данных</Link>
          </nav>
        </div>
      </div>
    </div>
  )
}
