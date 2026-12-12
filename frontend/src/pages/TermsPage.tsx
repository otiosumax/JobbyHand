import { Link } from 'react-router'
import { usePageMeta } from '../lib/usePageMeta'
import styles from './static.module.css'

export function TermsPage() {
  usePageMeta(
    'Условия использования | JobbyHand',
    'JobbyHand это агрегатор объявлений: что мы делаем, откуда данные, кто отвечает за сделку и почему мы не даём гарантий.',
  )

  return (
    <div className={styles.page}>
      <div className="container">
        <article className={styles.article}>
          <header className={styles.header}>
            <h1 className={styles.title}>Условия использования</h1>
            <p className={styles.lead}>
              Короткие правила: что делает JobbyHand, откуда данные и кто отвечает за сделку.
            </p>
            <p className={styles.meta}>Редакция от 12 декабря 2026 года</p>
          </header>

          <section className={styles.section}>
            <h2>Что такое JobbyHand</h2>
            <div className={styles.body}>
              <p>
                JobbyHand собирает опубликованные объявления о разовых услугах с Авито, Профи.ру
                и Яндекс Услуг и показывает их в одной смете. Мы не площадка, не агентство и не
                сторона договора между вами и мастером.
              </p>
            </div>
          </section>

          <section className={styles.section}>
            <h2>Откуда данные</h2>
            <div className={styles.body}>
              <p>
                Данные приходят из открытых объявлений площадок и обновляются примерно каждые
                6 часов. Мы стараемся показывать актуальные цену и оценку, но не обещаем, что
                объявление не изменилось минуту назад.
              </p>
            </div>
          </section>

          <section className={styles.section}>
            <h2>Переход на сторонние площадки</h2>
            <div className={styles.body}>
              <p>
                Ссылка открывает объявление на сайте площадки в новой вкладке. Дальше действуют
                правила площадки: оплата, отмена, споры и переписка. Мы в этих отношениях не
                участвуем.
              </p>
            </div>
          </section>

          <section className={styles.section}>
            <h2>Цена и договор</h2>
            <div className={styles.body}>
              <p>
                Цена в смете справочная. Слово «от» означает нижнюю границу, выезд и материалы
                могут стоить отдельно. Договор вы заключаете с мастером или площадкой, там же
                проходит оплата. JobbyHand оплату не принимает и комиссию не берёт.
              </p>
            </div>
          </section>

          <section className={styles.section}>
            <h2>Гарантий нет</h2>
            <div className={styles.body}>
              <p>
                Мы не проверяем квалификацию, документы и репутацию мастеров и не отвечаем за
                качество работы, сроки и итоговую цену. Сайт и данные предоставляются как есть.
                Решение о заказе вы принимаете сами.
              </p>
            </div>
          </section>

          <section className={styles.section}>
            <h2>Права на сайт и данные</h2>
            <div className={styles.body}>
              <p>
                Тексты, подбор категорий и оформление JobbyHand принадлежат нам. Названия
                и логотипы площадок принадлежат их владельцам. Копировать нашу базу и собирать
                данные с сайта автоматически нельзя: у каждой площадки свои правила, и мы их
                соблюдаем.
              </p>
            </div>
          </section>

          <section className={styles.section}>
            <h2>Изменения</h2>
            <div className={styles.body}>
              <p>
                Мы можем менять эти условия. Новая редакция появляется на этой странице с новой
                датой, старая перестаёт действовать. Если вы продолжаете пользоваться сайтом
                после публикации, вы принимаете новую редакцию.
              </p>
            </div>
          </section>

          <nav className={styles.links} aria-label="Дальше">
            <Link to="/about-data">О данных</Link>
            <Link to="/privacy">Политика обработки данных</Link>
            <Link to="/">В каталог</Link>
          </nav>
        </article>
      </div>
    </div>
  )
}
