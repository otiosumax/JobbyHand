import { useMemo, useState, type ReactNode } from 'react'

type Source = 'avito' | 'profi' | 'yandex'
type PriceUnit = 'service' | 'hour' | 'm2'
type Sort = 'rating' | 'price-asc' | 'price-desc'

type Listing = {
  id: number
  title: string
  master: string
  categoryId: string
  price: number | null
  priceUnit: PriceUnit
  rating: number | null
  reviews: number | null
  source: Source
}

const SOURCE_NAME: Record<Source, string> = {
  avito: 'Авито',
  profi: 'Профи.ру',
  yandex: 'Яндекс Услуги',
}

const UNIT_NAME: Record<PriceUnit, string> = {
  service: 'за услугу',
  hour: 'за час',
  m2: 'за м²',
}

const CATEGORIES = [
  { id: 'all', name: 'Все' },
  { id: 'plumbing', name: 'Сантехника' },
  { id: 'electric', name: 'Электрика' },
  { id: 'furniture', name: 'Сборка мебели' },
  { id: 'cleaning', name: 'Уборка' },
  { id: 'moving', name: 'Грузчики' },
]

const LISTINGS: Listing[] = [
  {
    id: 1,
    title: 'Установка смесителя',
    master: 'Иван П.',
    categoryId: 'plumbing',
    price: 1500,
    priceUnit: 'service',
    rating: 4.8,
    reviews: 37,
    source: 'avito',
  },
  {
    id: 2,
    title: 'Замена проводки в комнате',
    master: 'Сергей М.',
    categoryId: 'electric',
    price: 2400,
    priceUnit: 'service',
    rating: 4.6,
    reviews: 12,
    source: 'profi',
  },
  {
    id: 3,
    title: 'Сборка шкафа на 2 метра',
    master: 'Анна К.',
    categoryId: 'furniture',
    price: null,
    priceUnit: 'service',
    rating: 4.9,
    reviews: 54,
    source: 'yandex',
  },
  {
    id: 4,
    title: 'Мытьё окон, шесть створок',
    master: 'Дмитрий О.',
    categoryId: 'cleaning',
    price: 1200,
    priceUnit: 'service',
    rating: null,
    reviews: null,
    source: 'avito',
  },
  {
    id: 5,
    title: 'Повесить полку',
    master: 'Алексей Р.',
    categoryId: 'plumbing',
    price: 800,
    priceUnit: 'service',
    rating: 5,
    reviews: 3,
    source: 'profi',
  },
  {
    id: 6,
    title: 'Вынести старую мебель',
    master: 'Мурат С.',
    categoryId: 'moving',
    price: 1500,
    priceUnit: 'hour',
    rating: 4.4,
    reviews: 21,
    source: 'yandex',
  },
]

const SWATCHES = [
  { token: 'paper', value: '#FFFFF0', role: 'фон страницы, слоновая кость' },
  { token: 'paper-2', value: 'oklch(95.5% 0.014 95)', role: 'полосы, поля, состояния' },
  { token: 'paper-3', value: 'oklch(91% 0.018 95)', role: 'наведение строки' },
  { token: 'ink', value: '#303841', role: 'текст и тёмная панель' },
  { token: 'muted', value: '#3A4750', role: 'подписи, 9.5:1 на бумаге' },
  { token: 'rule', value: 'oklch(84% 0.016 92)', role: 'волосяные линейки' },
  { token: 'accent', value: '#BE3144', role: 'заливка выхода на площадку' },
  { token: 'accent-text', value: 'oklch(45.5% 0.16 18)', role: 'красный текст ссылки, 7.9:1' },
  { token: 'accent-ink', value: 'oklch(98% 0.006 95)', role: 'текст на заливке, 5.4:1' },
  { token: 'on-ink', value: '#FFFFF0', role: 'текст на тёмной панели' },
]

const RULES = [
  {
    term: 'Красный только на выход',
    text: 'Заливка и красный текст остаются за действием, которое уводит на площадку.',
  },
  {
    term: 'Ошибки чернилами',
    text: 'Красный не значит ошибка: сообщение набирается основным цветом и весом 600.',
  },
  {
    term: 'Цифры табличные',
    text: 'Цена и рейтинг не дёргаются при сортировке и смене строк.',
  },
  {
    term: 'Фотографий нет',
    text: 'Страницу несут набор и таблица: портрет мастера не помогает сравнению.',
  },
]

const numberFormat = new Intl.NumberFormat('ru-RU')

function rub(value: number) {
  return `${numberFormat.format(value)}\u00A0₽`
}

function decimal(value: number) {
  return value.toFixed(1).replace('.', ',')
}

function reviewsWord(count: number) {
  const last = count % 10
  const lastTwo = count % 100
  if (last === 1 && lastTwo !== 11) return 'отзыв'
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return 'отзыва'
  return 'отзывов'
}

function order(a: number | null, b: number | null, direction: 1 | -1) {
  if (a === null && b === null) return 0
  if (a === null) return 1
  if (b === null) return -1
  return (a - b) * direction
}

function Chevron() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
      <path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

type SectionProps = {
  id: string
  title: string
  intro?: string
  variant?: 'plain' | 'well'
  children: ReactNode
}

function Section({ id, title, intro, variant, children }: SectionProps) {
  return (
    <section id={id} className={variant ? `section section-${variant}` : 'section'}>
      <div className="section-head">
        <h2>{title}</h2>
        {intro ? <p>{intro}</p> : null}
      </div>
      <div className="section-body">{children}</div>
    </section>
  )
}

function Swatches() {
  return (
    <ul className="swatches">
      {SWATCHES.map((swatch) => (
        <li className="swatch" key={swatch.token}>
          <span
            className="swatch-chip"
            style={{ background: `var(--color-${swatch.token})` }}
            aria-hidden="true"
          />
          <span className="swatch-name">{swatch.token}</span>
          <span className="swatch-value">{swatch.value}</span>
          <span className="swatch-role">{swatch.role}</span>
        </li>
      ))}
    </ul>
  )
}

function Ledger() {
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState<Sort>('rating')

  const rows = useMemo(() => {
    const filtered =
      category === 'all' ? LISTINGS : LISTINGS.filter((item) => item.categoryId === category)
    const sorted = [...filtered]
    sorted.sort((a, b) => {
      if (sort === 'rating') {
        return order(b.rating, a.rating, -1) || order(a.price, b.price, 1)
      }
      if (sort === 'price-asc') {
        return order(a.price, b.price, 1) || order(b.rating, a.rating, -1)
      }
      return order(a.price, b.price, -1) || order(b.rating, a.rating, -1)
    })
    return sorted
  }, [category, sort])

  const priceSort =
    sort === 'price-asc' ? 'ascending' : sort === 'price-desc' ? 'descending' : 'none'

  return (
    <>
      <div className="ledger-tools">
        <div className="cats" role="group" aria-label="Вид услуги">
          {CATEGORIES.map((item) => (
            <button
              key={item.id}
              type="button"
              className="cat"
              aria-pressed={category === item.id}
              onClick={() => setCategory(item.id)}
            >
              {item.name}
            </button>
          ))}
        </div>
        <p className="ledger-count" role="status">
          {rows.length} из {LISTINGS.length} объявлений
        </p>
      </div>
      <table className="ledger" aria-describedby="ledger-note">
        <thead>
          <tr>
            <th scope="col">Услуга</th>
            <th scope="col" className="th-price" aria-sort={priceSort}>
              <button
                type="button"
                className="sort"
                data-dir={sort === 'price-asc' ? 'asc' : 'desc'}
                data-active={sort.startsWith('price')}
                onClick={() => setSort(sort === 'price-asc' ? 'price-desc' : 'price-asc')}
              >
                Цена
                <Chevron />
              </button>
            </th>
            <th scope="col" aria-sort={sort === 'rating' ? 'descending' : 'none'}>
              <button
                type="button"
                className="sort"
                data-dir="desc"
                data-active={sort === 'rating'}
                onClick={() => setSort('rating')}
              >
                Рейтинг
                <Chevron />
              </button>
            </th>
            <th scope="col">Площадка</th>
            <th scope="col">
              <span className="visually-hidden">Переход</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((item) => (
            <tr key={item.id}>
              <td className="cell-service">
                <a className="cell-title" href={`/listings/${item.id}`}>
                  {item.title}
                </a>
                <span className="cell-master">{item.master}</span>
              </td>
              <td className="cell-price">
                {item.price === null ? (
                  <span className="cell-empty">цена не указана</span>
                ) : (
                  <>
                    <span className="price">{rub(item.price)}</span>
                    <span className="price-unit">{UNIT_NAME[item.priceUnit]}</span>
                  </>
                )}
              </td>
              <td className="cell-rating">
                {item.rating === null || item.reviews === null ? (
                  <span className="cell-empty">нет оценки</span>
                ) : (
                  <>
                    <span className="rating">{decimal(item.rating)}</span>
                    <span className="rating-note">
                      {item.reviews} {reviewsWord(item.reviews)}
                    </span>
                  </>
                )}
              </td>
              <td className="cell-source">
                <span className="source">{SOURCE_NAME[item.source]}</span>
              </td>
              <td className="cell-action">
                <a
                  className="go"
                  href={`/api/listings/${item.id}/go`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Открыть
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="ledger-caption" id="ledger-note">
        Заголовок строки ведёт на /listings/:id, «Открыть» на /api/listings/:id/go. Цена
        сортируется кликом в заголовок, пустые значения уходят в конец.
      </p>
    </>
  )
}

function UiKit() {
  return (
    <div className="page">
      <a className="skip-link" href="#main">
        К содержанию
      </a>

      <header className="masthead">
        <div className="container masthead-row">
          <a className="brand" href="#main">
            JobbyHand
          </a>
          <span className="masthead-note">UI-кит, декабрь 2026</span>
        </div>
      </header>

      <div className="shell container">
        <nav className="index" aria-label="Разделы">
          <a href="#colour">Цвет</a>
          <a href="#type">Шрифт</a>
          <a href="#grid">Сетка</a>
          <a href="#controls">Кнопки</a>
          <a href="#fields">Поля</a>
          <a href="#ledger">Смета</a>
          <a href="#price-panel">Ценник</a>
          <a href="#states">Состояния</a>
          <a href="#rules">Правила</a>
        </nav>

        <main id="main">
          <div className="intro">
            <h1>UI-кит</h1>
            <p>
              Цвет, шрифт и компоненты каталога мастеров. Здесь собрано всё, из чего строятся
              смета, карточка и состояния каталога.
            </p>
          </div>

          <Section
            id="colour"
            title="Цвет"
            intro="Слоновая кость, чернила и красный с производными. Красный занят только выходом на площадку, поэтому ошибки набираются основным цветом."
          >
            <Swatches />
          </Section>

          <Section
            id="type"
            title="Шрифт"
            intro="Piazzolla в заголовках, Golos Text в тексте и цифрах. Три веса на всю страницу."
          >
            <div className="specimen">
              <p className="sample-display">Мастера с трёх площадок</p>
              <p className="specimen-meta">Piazzolla 600, 84/1.02, трекинг −0.025em</p>
            </div>
            <div className="specimen">
              <p className="sample-section">Как приведены цены</p>
              <p className="specimen-meta">Piazzolla 600, 56/1.05</p>
            </div>
            <div className="specimen">
              <p className="sample-title">Установка смесителя</p>
              <p className="specimen-meta">Piazzolla 600, 31/1.1, заголовок карточки</p>
            </div>
            <div className="specimen">
              <p className="sample-body">
                Цена за выезд, за час и за квадратный метр не сравниваются между собой. Единица
                указана у каждой цены, рейтинги всех площадок приведены к шкале от 0 до 5.
              </p>
              <p className="specimen-meta">Golos Text 400, 16/1.55, мера 62ch</p>
            </div>
            <div className="specimen">
              <p className="sample-meta">Обновлено 11 декабря, 09:40</p>
              <p className="specimen-meta">Golos Text 400, 14, подпись</p>
            </div>
            <div className="specimen">
              <div className="sample-figures">
                <span className="sample-price">1 500 ₽</span>
                <span className="sample-rating">4,8</span>
              </div>
              <p className="specimen-meta">Golos Text 400, табличные цифры, 72 и 20</p>
            </div>
          </Section>

          <Section
            id="grid"
            title="Сетка и отступы"
            intro="12 колонок, зазор 24, контейнер 1392. Шаг отступов начинается с 8."
            variant="well"
          >
            <div className="grid-strip" aria-hidden="true">
              {Array.from({ length: 12 }, (_, index) => (
                <span key={index} />
              ))}
            </div>
            <div className="scale">
              {[
                { token: 'xs', value: '8' },
                { token: 'sm', value: '12' },
                { token: 'md', value: '16' },
                { token: 'lg', value: '24' },
                { token: 'xl', value: '40' },
                { token: '2xl', value: '64' },
              ].map((item) => (
                <div className="scale-item" key={item.token}>
                  <span className={`scale-bar scale-bar-${item.token}`} aria-hidden="true" />
                  <span className="scale-label">
                    {item.token}, {item.value}
                  </span>
                </div>
              ))}
            </div>
          </Section>

          <Section
            id="controls"
            title="Кнопки"
            intro="Одна залитая кнопка на экран. Вторичная обведена чернилами, красный текст остаётся за выходом на площадку."
          >
            <h3 className="demo-title">Основная</h3>
            <div className="states-grid">
              <figure className="state">
                <button className="btn btn-primary" type="button">
                  Открыть на Авито
                </button>
                <figcaption>обычная</figcaption>
              </figure>
              <figure className="state">
                <button className="btn btn-primary is-hover" type="button">
                  Открыть на Авито
                </button>
                <figcaption>наведение</figcaption>
              </figure>
              <figure className="state">
                <button className="btn btn-primary is-active" type="button">
                  Открыть на Авито
                </button>
                <figcaption>нажатие</figcaption>
              </figure>
              <figure className="state">
                <button className="btn btn-primary is-focus" type="button">
                  Открыть на Авито
                </button>
                <figcaption>фокус</figcaption>
              </figure>
              <figure className="state">
                <button className="btn btn-primary" type="button" disabled>
                  Открыть на Авито
                </button>
                <figcaption>недоступна</figcaption>
              </figure>
            </div>

            <h3 className="demo-title">Вторичная и ссылки</h3>
            <div className="states-grid">
              <figure className="state">
                <button className="btn btn-secondary" type="button">
                  Снять ограничение
                </button>
                <figcaption>обычная</figcaption>
              </figure>
              <figure className="state">
                <button className="btn btn-secondary is-hover" type="button">
                  Снять ограничение
                </button>
                <figcaption>наведение</figcaption>
              </figure>
              <figure className="state">
                <button className="btn btn-secondary is-active" type="button">
                  Снять ограничение
                </button>
                <figcaption>нажатие</figcaption>
              </figure>
              <figure className="state">
                <button className="btn btn-secondary" type="button" disabled>
                  Снять ограничение
                </button>
                <figcaption>недоступна</figcaption>
              </figure>
              <figure className="state">
                <a className="link-out" href="/api/listings/1/go" target="_blank" rel="noopener noreferrer">
                  Открыть на Авито
                </a>
                <figcaption>ссылка на выход</figcaption>
              </figure>
            </div>
          </Section>

          <Section
            id="fields"
            title="Поля и фильтры"
            intro="Высота 48, граница 1px, фокус кольцом снаружи. Подписи в одно слово, единица стоит в поле."
            variant="plain"
          >
            <div className="band">
              <div className="filters">
                <label className="field">
                  <span className="field-label">Цена от</span>
                  <span className="field-control">
                    <input
                      className="input"
                      type="text"
                      inputMode="numeric"
                      name="price_min"
                      placeholder="0"
                    />
                    <span className="field-suffix">₽</span>
                  </span>
                </label>

                <label className="field">
                  <span className="field-label">Цена до</span>
                  <span className="field-control">
                    <input
                      className="input"
                      type="text"
                      inputMode="numeric"
                      name="price_max"
                      placeholder="3 000"
                    />
                    <span className="field-suffix">₽</span>
                  </span>
                </label>

                <label className="field">
                  <span className="field-label">Рейтинг</span>
                  <span className="select-wrap">
                    <select className="select" name="rating_min" defaultValue="any">
                      <option value="any">любой</option>
                      <option value="4">от 4</option>
                      <option value="4.5">от 4,5</option>
                    </select>
                    <span className="select-caret" aria-hidden="true">
                      <Chevron />
                    </span>
                  </span>
                </label>

                <label className="field">
                  <span className="field-label">Сначала</span>
                  <span className="select-wrap">
                    <select className="select" name="sort" defaultValue="rating">
                      <option value="rating">с высоким рейтингом</option>
                      <option value="reviews">с отзывами</option>
                      <option value="price-asc">дешёвые</option>
                      <option value="price-desc">дорогие</option>
                    </select>
                    <span className="select-caret" aria-hidden="true">
                      <Chevron />
                    </span>
                  </span>
                </label>
              </div>

              <div className="filters">
                <label className="field">
                  <span className="field-label">Рейтинг</span>
                  <span className="select-wrap">
                    <select className="select" name="rating_disabled" defaultValue="any" disabled>
                      <option value="any">любой</option>
                    </select>
                    <span className="select-caret" aria-hidden="true">
                      <Chevron />
                    </span>
                  </span>
                </label>

                <label className="field">
                  <span className="field-label">Цена до</span>
                  <span className="field-control">
                    <input
                      className="input is-error"
                      type="text"
                      inputMode="numeric"
                      name="price_max_error"
                      defaultValue="900"
                      aria-invalid="true"
                      aria-describedby="price-error"
                    />
                    <span className="field-suffix">₽</span>
                  </span>
                  <span className="field-error" id="price-error">
                    Нижняя граница больше верхней
                  </span>
                </label>
              </div>
            </div>
          </Section>

          <Section
            id="ledger"
            title="Строка сметы"
            intro="Пять колонок, цена справа, площадка рядом. Наведение подсвечивает строку фоном, без подъёма."
            variant="plain"
          >
            <Ledger />
          </Section>

          <Section
            id="price-panel"
            title="Ценник"
            intro="Тёмная панель для одного числа. Стоит справа в карточке: цена, единица, рейтинг, площадка и кнопка."
            variant="plain"
          >
            <div className="card-demo">
              <div className="card-text">
                <h3 className="card-title">Установка смесителя</h3>
                <p className="card-master">Иван П., Сантехника</p>
                <p className="card-body">
                  Меняет смеситель за час, старый снимает и забирает. Выезд по Москве, цена за
                  работу.
                </p>
                <dl className="card-facts">
                  <div>
                    <dt>Категория</dt>
                    <dd>Сантехника</dd>
                  </div>
                  <div>
                    <dt>Город</dt>
                    <dd>Москва</dd>
                  </div>
                  <div>
                    <dt>Обновлено</dt>
                    <dd>11 декабря</dd>
                  </div>
                </dl>
              </div>

              <figure className="panel-demo">
                <div className="price-panel">
                  <div className="pp-head">
                    <p className="pp-price">1 500 ₽</p>
                    <p className="pp-unit">за услугу</p>
                  </div>
                  <div className="pp-facts">
                    <div>
                      <p className="pp-rating">4,8</p>
                      <p className="pp-note">37 отзывов</p>
                    </div>
                    <p className="pp-source">Авито</p>
                  </div>
                  <a
                    className="btn btn-primary"
                    href="/api/listings/1/go"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Открыть на Авито
                  </a>
                  <p className="pp-note">Откроется на Авито в новой вкладке</p>
                </div>
                <figcaption>Высота панели задаётся содержимым, ширина не больше 360.</figcaption>
              </figure>
            </div>
          </Section>

          <Section
            id="states"
            title="Состояния"
            intro="Пусто, ошибка и загрузка живут в тех же линейках, что и таблица. Ни одна не рисует иллюстрацию."
            variant="plain"
          >
            <div className="skeleton" aria-hidden="true">
              {Array.from({ length: 4 }, (_, index) => (
                <div className="skeleton-row" key={index}>
                  <span className="skeleton-bar" />
                  <span className="skeleton-bar" />
                  <span className="skeleton-bar" />
                  <span className="skeleton-bar" />
                </div>
              ))}
            </div>

            <div className="states">
              <div className="state-well">
                <h3>Пусто</h3>
                <p>Цена до 1 000 ₽ и рейтинг от 4,5 отсёкли все объявления.</p>
                <button className="btn btn-secondary" type="button">
                  Снять ограничение по цене
                </button>
              </div>
              <div className="state-well">
                <h3>Каталог не ответил</h3>
                <p>Последние данные от 11 декабря, 09:40.</p>
                <button className="btn btn-secondary" type="button">
                  Повторить
                </button>
              </div>
              <div className="state-well">
                <h3>Снято с площадки</h3>
                <p>Мастер убрал объявление или оно устарело. Остальные ждут в смете.</p>
                <a className="btn btn-secondary" href="#ledger">
                  К смете
                </a>
              </div>
            </div>
          </Section>
        </main>
      </div>

      <section className="rules" id="rules">
        <div className="container">
          <h2>Правила</h2>
          <dl>
            {RULES.map((rule) => (
              <div key={rule.term}>
                <dt>{rule.term}</dt>
                <dd>{rule.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <footer className="footer">
        <div className="container footer-row">
          <span className="brand">JobbyHand</span>
          <span>Цены и отзывы в примерах условные</span>
          <span>декабрь 2026</span>
        </div>
      </footer>
    </div>
  )
}

export default UiKit
