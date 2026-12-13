import { Link } from 'react-router'
import { usePageMeta } from '../lib/usePageMeta'
import styles from './static.module.css'

export function PrivacyPage() {
  usePageMeta(
    'Политика обработки данных | JobbyHand',
    'Что сайт записывает в журналы, что хранит в браузере, сколько это живёт и чего мы не собираем.',
  )

  return (
    <div className={styles.page}>
      <div className="container">
        <article className={styles.article}>
          <header className={styles.header}>
            <h1 className={styles.title}>Политика обработки данных</h1>
            <p className={styles.lead}>
              Что сайт записывает, зачем это нужно и сколько данные хранятся.
            </p>
            <p className={styles.meta}>Редакция от 12 декабря 2026 года</p>
          </header>

          <section className={styles.section}>
            <h2>Коротко</h2>
            <div className={styles.body}>
              <p>
                На сайте нет cookie, аккаунтов и аналитики. Мы не продаём и не передаём данные
                третьим лицам. Всё, что остаётся на сервере, это технический журнал запросов
                и счётчики открытий карточек и переходов на площадку.
              </p>
            </div>
          </section>

          <section className={styles.section}>
            <h2>Что обрабатываем</h2>
            <div className={styles.body}>
              <ul className={styles.list}>
                <li>
                  <strong>Серверные логи.</strong> IP-адрес, user-agent и время запроса. Они
                  нужны, чтобы сайт отвечал и чтобы отличить сбой от обычной нагрузки.
                </li>
                <li>
                  <strong>События.</strong> При открытии карточки и переходе на площадку сервер
                  записывает id объявления, площадку и время. С именем и почтой эти записи не
                  связаны.
                </li>
                <li>
                  <strong>sessionStorage.</strong> Браузер хранит адрес последней страницы
                  каталога, чтобы ссылка «Все объявления» вернула вас туда, откуда вы пришли.
                  Это хранилище живёт до закрытия вкладки.
                </li>
              </ul>
            </div>
          </section>

          <section className={styles.section}>
            <h2>Чего не делаем</h2>
            <div className={styles.body}>
              <ul className={styles.list}>
                <li>Не ставим cookie и не просим согласие на них: ставить нечего.</li>
                <li>Не создаём аккаунты, не просим почту и телефон.</li>
                <li>Не подключаем аналитику, рекламные пиксели и сторонние счётчики.</li>
                <li>
                  Не передаём данные третьим лицам. На площадку вы уходите сами по обычной
                  ссылке.
                </li>
              </ul>
            </div>
          </section>

          <section className={styles.section}>
            <h2>Сколько храним</h2>
            <div className={styles.body}>
              <p>
                Серверные логи храним 30 дней, затем удаляем. Записи о событиях нужны для
                счёта переходов и хранятся вместе с логами. Данные в sessionStorage исчезают,
                когда вы закрываете вкладку.
              </p>
            </div>
          </section>

          <section className={styles.section}>
            <h2>Ваши права</h2>
            <div className={styles.body}>
              <p>
                Вы можете спросить, какие данные о вас есть, и попросить их удалить. Аккаунтов
                у нас нет, поэтому связать запись в журнале с человеком обычно нельзя, но
                обращение мы рассмотрим. Право пожаловаться в надзорный орган у вас есть всегда.
              </p>
            </div>
          </section>

          <section className={styles.section}>
            <h2>Контакт</h2>
            <div className={styles.body}>
              <p>Контакт для обращений появится вместе с запуском.</p>
            </div>
          </section>

          <section className={styles.section}>
            <h2>Изменения</h2>
            <div className={styles.body}>
              <p>
                Новая редакция появляется на этой странице с новой датой. Если политика
                поменяется, дата изменится вместе с ней.
              </p>
            </div>
          </section>

          <nav className={styles.links} aria-label="Дальше">
            <Link to="/about-data">О данных</Link>
            <Link to="/terms">Условия использования</Link>
            <Link to="/">В каталог</Link>
          </nav>
        </article>
      </div>
    </div>
  )
}
