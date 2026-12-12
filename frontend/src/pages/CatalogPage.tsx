import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react'
import { useQueryClient, type QueryClient } from '@tanstack/react-query'
import { Link, useLocation, useParams, useSearchParams } from 'react-router'
import { ApiError } from '../api/client'
import type { ListingPage, Sort } from '../api/types'
import { CategoryTabs } from '../features/catalog/CategoryTabs'
import { ListingTable } from '../features/catalog/ListingTable'
import { Pagination } from '../features/catalog/Pagination'
import {
  DEFAULT_SORT,
  PAGE_SIZE,
  RATING_PRESETS,
  SORT_OPTIONS,
  catalogUrl,
  countActiveFilters,
  describeFilters,
  formatRating,
  hasFilters,
  parseFilters,
  serializeFilters,
  type CatalogFilters,
} from '../features/catalog/filters'
import { useCategories, useListings } from '../features/listings/queries'
import { formatDateTime, plural } from '../lib/format'
import { usePageMeta } from '../lib/usePageMeta'
import styles from './catalog.module.css'

const ROOT_TITLE = 'Мастера разовых услуг'
const ROOT_LEAD = 'Цены и рейтинги мастеров с трёх площадок.'
const CATEGORY_LEAD = 'Цены и рейтинги мастеров этого вида услуг.'
const UNKNOWN_TITLE = 'Такой категории нет'
const UNKNOWN_LEAD = 'Ссылка на этот вид услуг устарела.'
const LAST_URL_KEY = 'catalog:lastUrl'
const PRICE_DEBOUNCE = 400

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
    return window.matchMedia(query).matches
  })

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const list = window.matchMedia(query)
    const update = () => setMatches(list.matches)
    update()
    list.addEventListener('change', update)
    return () => list.removeEventListener('change', update)
  }, [query])

  return matches
}

function Caret() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
      <path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

function CatalogSkeleton() {
  return (
    <div className="skeleton" role="status">
      <span className="visually-hidden">Загружаем предложения</span>
      {Array.from({ length: 6 }, (_, index) => (
        <div className="skeleton-row" key={index} aria-hidden="true">
          <span className="skeleton-bar" />
          <span className="skeleton-bar" />
          <span className="skeleton-bar" />
          <span className="skeleton-bar" />
        </div>
      ))}
    </div>
  )
}

function findLastGeneratedAt(queryClient: QueryClient): string | null {
  let latest: string | null = null
  for (const query of queryClient.getQueryCache().findAll({ queryKey: ['listings'] })) {
    const page = query.state.data as ListingPage | undefined
    if (page !== undefined && (latest === null || page.generatedAt > latest)) {
      latest = page.generatedAt
    }
  }
  return latest
}

export function CatalogPage() {
  const params = useParams()
  const categoryId = params.id ?? null
  const isCategoryRoute = categoryId !== null
  const { pathname, search } = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const queryClient = useQueryClient()
  const isDesktop = useMediaQuery('(min-width: 60rem)')

  const filters = parseFilters(searchParams)
  const canonicalSearch = serializeFilters(filters).toString()

  const categories = useCategories()
  const category = categoryId
    ? (categories.data?.items.find((item) => item.id === categoryId) ?? null)
    : null

  const listingQuery = {
    ...(categoryId === null ? {} : { category: categoryId }),
    ...(filters.price_min === null ? {} : { price_min: filters.price_min }),
    ...(filters.price_max === null ? {} : { price_max: filters.price_max }),
    ...(filters.rating_min === null ? {} : { rating_min: filters.rating_min }),
    ...(filters.sort === DEFAULT_SORT ? {} : { sort: filters.sort }),
    ...(filters.page === 1 ? {} : { page: filters.page }),
    limit: PAGE_SIZE,
  }

  const listings = useListings(listingQuery)
  const data = listings.data ?? null

  const apiError = listings.error instanceof ApiError ? listings.error : null
  const categoryUnknown =
    apiError?.field === 'category' ||
    (isCategoryRoute && categories.data !== undefined && category === null)

  const dataCategoryName =
    data?.items.find((item) => item.categoryId === categoryId)?.categoryName ?? null
  const categoryName = category?.name ?? dataCategoryName

  const pageHeading = categoryUnknown
    ? UNKNOWN_TITLE
    : isCategoryRoute
      ? (categoryName ?? 'Вид услуг')
      : ROOT_TITLE

  const lead = categoryUnknown ? UNKNOWN_LEAD : isCategoryRoute ? CATEGORY_LEAD : ROOT_LEAD

  const metaTitle = categoryUnknown
    ? `${UNKNOWN_TITLE}, JobbyHand`
    : isCategoryRoute
      ? `${pageHeading}: мастера и цены, JobbyHand`
      : `${ROOT_TITLE}, JobbyHand`

  const metaDescription = categoryUnknown
    ? 'Категория не найдена. Посмотрите, какие виды услуг есть в каталоге JobbyHand.'
    : isCategoryRoute
      ? `Мастера по услуге «${pageHeading}»: цены за услугу, час и квадратный метр, рейтинги и отзывы.`
      : 'Цены, рейтинги и отзывы мастеров с Авито, Профи.ру и Яндекс Услуг в одной смете.'

  usePageMeta(metaTitle, metaDescription)

  const totalPages =
    data === null ? 1 : Math.max(1, Math.ceil(data.total / Math.max(1, data.limit)))
  const outOfRange = data !== null && !categoryUnknown && filters.page > totalPages
  const isFirstLoad = listings.isPending && data === null
  const activeCount = countActiveFilters(filters)
  const conditions = describeFilters(filters)

  const total = data?.total ?? 0
  const totalWord = plural(total, ['предложение', 'предложения', 'предложений'])
  const summary = data
    ? `${total} ${totalWord}, обновлено ${formatDateTime(data.generatedAt)}.`
    : ''

  const lastGeneratedAt = apiError !== null && data === null ? findLastGeneratedAt(queryClient) : null

  const [filtersOpen, setFiltersOpen] = useState(false)
  const detailsOpen = isDesktop || filtersOpen

  const [priceMinDraft, setPriceMinDraft] = useState(() =>
    filters.price_min === null ? '' : String(filters.price_min),
  )
  const [priceMaxDraft, setPriceMaxDraft] = useState(() =>
    filters.price_max === null ? '' : String(filters.price_max),
  )
  const priceTimer = useRef<number | null>(null)
  const filtersRef = useRef<CatalogFilters>(filters)

  useEffect(() => {
    filtersRef.current = filters
  }, [filters])

  useEffect(() => {
    return () => {
      if (priceTimer.current !== null) window.clearTimeout(priceTimer.current)
    }
  }, [])

  // URL это внешний источник цены: back, forward и «Снять ограничения» должны
  // вернуть поля к адресу, а не к последнему нажатию клавиши.
  /* oxlint-disable react/set-state-in-effect */
  useEffect(() => {
    if (priceTimer.current !== null) {
      window.clearTimeout(priceTimer.current)
      priceTimer.current = null
    }
    setPriceMinDraft(filters.price_min === null ? '' : String(filters.price_min))
    setPriceMaxDraft(filters.price_max === null ? '' : String(filters.price_max))
  }, [filters.price_min, filters.price_max])
  /* oxlint-enable react/set-state-in-effect */

  useEffect(() => {
    if (canonicalSearch === searchParams.toString()) return
    setSearchParams(new URLSearchParams(canonicalSearch), {
      replace: true,
      preventScrollReset: true,
    })
  }, [canonicalSearch, searchParams, setSearchParams])

  useEffect(() => {
    if (data === null || listings.isFetching) return
    if (filters.page > totalPages) {
      setSearchParams(serializeFilters({ ...filtersRef.current, page: totalPages }), {
        replace: true,
        preventScrollReset: true,
      })
    }
  }, [data, listings.isFetching, filters.page, totalPages, setSearchParams])

  useEffect(() => {
    try {
      window.sessionStorage.setItem(LAST_URL_KEY, `${pathname}${search}`)
    } catch {
      // Приватный режим может запретить хранилище: ссылка на карточке просто не появится.
    }
  }, [pathname, search])

  function updateFilters(patch: Partial<CatalogFilters>) {
    const next: CatalogFilters = { ...filtersRef.current, ...patch }
    if (patch.page === undefined) next.page = 1
    setSearchParams(serializeFilters(next), { preventScrollReset: true })
  }

  function commitPrice(field: 'min' | 'max', draft: { min: string; max: string }) {
    const rawMin = draft.min === '' ? null : Number(draft.min)
    const rawMax = draft.max === '' ? null : Number(draft.max)
    const min = rawMin === 0 ? null : rawMin
    const max = rawMax

    let nextMin = min
    let nextMax = max
    if (min !== null && max !== null && min > max) {
      // Правит последнее поле: нижняя граница не может быть выше верхней.
      if (field === 'max') nextMin = null
      else nextMax = null
    }

    setPriceMinDraft(nextMin === null ? '' : String(nextMin))
    setPriceMaxDraft(nextMax === null ? '' : String(nextMax))

    const base = filtersRef.current
    if (base.price_min === nextMin && base.price_max === nextMax) return

    setSearchParams(
      serializeFilters({ ...base, price_min: nextMin, price_max: nextMax, page: 1 }),
      { replace: true, preventScrollReset: true },
    )
  }

  function handlePriceInput(field: 'min' | 'max', raw: string) {
    const value = raw.replace(/\D+/g, '').slice(0, 9)
    const draft = {
      min: field === 'min' ? value : priceMinDraft,
      max: field === 'max' ? value : priceMaxDraft,
    }

    if (field === 'min') setPriceMinDraft(value)
    else setPriceMaxDraft(value)

    if (priceTimer.current !== null) window.clearTimeout(priceTimer.current)
    priceTimer.current = window.setTimeout(() => {
      priceTimer.current = null
      commitPrice(field, draft)
    }, PRICE_DEBOUNCE)
  }

  function resetLimits() {
    if (priceTimer.current !== null) {
      window.clearTimeout(priceTimer.current)
      priceTimer.current = null
    }
    setPriceMinDraft('')
    setPriceMaxDraft('')
    updateFilters({ price_min: null, price_max: null, rating_min: null })
  }

  function handleSortSelect(event: ChangeEvent<HTMLSelectElement>) {
    updateFilters({ sort: event.target.value as Sort })
  }

  function handleRatingChange(event: ChangeEvent<HTMLSelectElement>) {
    const value = event.target.value
    updateFilters({ rating_min: value === '' ? null : Number(value) })
  }

  function handleDetailsToggle(element: HTMLDetailsElement) {
    if (isDesktop) {
      if (!element.open) element.open = true
      return
    }
    setFiltersOpen(element.open)
  }

  function categoryHref(id: string | null): string {
    return catalogUrl(id, { ...filters, page: 1 })
  }

  function pageHref(page: number): string {
    return catalogUrl(categoryId, { ...filters, page })
  }

  function scrollToCatalog() {
    document.getElementById('catalog')?.scrollIntoView({ block: 'start' })
  }

  const ratingValue = filters.rating_min === null ? '' : String(filters.rating_min)
  const extraRating =
    filters.rating_min !== null && !RATING_PRESETS.includes(filters.rating_min)
      ? filters.rating_min
      : null

  let content: ReactNode = null

  if (categoryUnknown) {
    const items = categories.data?.items ?? []
    content = (
      <div className="state-well">
        <p>Выберите вид услуг из списка.</p>
        <ul className={styles.categoryLinks}>
          {items.map((item) => (
            <li key={item.id}>
              <Link to={`/category/${item.id}`}>{item.name}</Link>
            </li>
          ))}
          <li>
            <Link to="/">Все мастера</Link>
          </li>
        </ul>
      </div>
    )
  } else if (isFirstLoad || outOfRange) {
    content = <CatalogSkeleton />
  } else if (apiError !== null && data === null) {
    content = (
      <div className="state-well">
        <h3>Каталог не ответил</h3>
        <p>
          {lastGeneratedAt === null
            ? 'Запрос не прошёл. Попробуйте ещё раз.'
            : `Последние данные от ${formatDateTime(lastGeneratedAt)}.`}
        </p>
        <button
          className="btn btn-secondary"
          type="button"
          onClick={() => void listings.refetch()}
          disabled={listings.isFetching}
        >
          Повторить
        </button>
      </div>
    )
  } else if (data !== null) {
    content = (
      <>
        {apiError !== null ? (
          <div className={styles.stale} role="status">
            <p>
              Обновить данные не удалось. Показаны результаты от{' '}
              {formatDateTime(data.generatedAt)}.
            </p>
            <button
              className="btn btn-secondary"
              type="button"
              onClick={() => void listings.refetch()}
              disabled={listings.isFetching}
            >
              Повторить
            </button>
          </div>
        ) : null}

        {data.items.length > 0 ? (
          <>
            <ListingTable
              items={data.items}
              sort={filters.sort}
              caption={
                categoryName === null
                  ? 'Мастера и цены: все виды услуг'
                  : `Мастера и цены: ${categoryName}`
              }
              describedBy="catalog-units"
              onSortChange={(sort) => updateFilters({ sort })}
            />
            <p className="ledger-caption" id="catalog-units">
              Цена указана за услугу, час или квадратный метр, как на площадке. Между единицами
              мы не пересчитываем. Если цены нет, в строке стоит «цена не указана».
            </p>
            <Pagination
              page={filters.page}
              totalPages={totalPages}
              hrefFor={pageHref}
              onNavigate={scrollToCatalog}
            />
          </>
        ) : hasFilters(filters) ? (
          <div className="state-well">
            <h3>Под условия ничего не подошло</h3>
            <p>
              Сейчас задано: {conditions.join(', ')}. Снимите ограничения, чтобы увидеть всех
              мастеров.
            </p>
            <button className="btn btn-secondary" type="button" onClick={resetLimits}>
              Снять ограничения
            </button>
          </div>
        ) : isCategoryRoute ? (
          <div className="state-well">
            <h3>В этом виде услуг пока нет предложений</h3>
            <p>Каталог обновляется каждые шесть часов. Пока можно посмотреть всех мастеров.</p>
            <Link className="btn btn-secondary" to="/">
              Смотреть всех мастеров
            </Link>
          </div>
        ) : (
          <div className="state-well">
            <h3>Пока нет предложений</h3>
            <p>Каталог обновляется каждые шесть часов. Загляните позже.</p>
            <Link className="btn btn-secondary" to="/about-data">
              Как мы собираем данные
            </Link>
          </div>
        )}
      </>
    )
  }

  return (
    <div className={`container ${styles.page}`}>
      {isCategoryRoute && !categoryUnknown ? (
        <nav className={styles.breadcrumbs} aria-label="Хлебные крошки">
          <Link to="/">Главная</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{categoryName ?? pageHeading}</span>
        </nav>
      ) : null}

      <header className={styles.header}>
        <h1 className={styles.title}>{pageHeading}</h1>
        <p className={styles.lead}>{lead}</p>
      </header>

      <section className={styles.catalog}>
        <div className={`ledger-tools ${styles.tools}`}>
          <CategoryTabs
            items={categories.data?.items ?? []}
            currentId={categoryId}
            hrefFor={categoryHref}
          />
          {data !== null && !categoryUnknown ? (
            <div className={styles.stats}>
              <p className="ledger-count" role="status">
                {summary}
              </p>
              <label className={styles.sortField}>
                <span className={styles.sortLabel}>Сначала</span>
                <span className="select-wrap">
                  <select className="select" value={filters.sort} onChange={handleSortSelect}>
                    {SORT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <span className="select-caret" aria-hidden="true">
                    <Caret />
                  </span>
                </span>
              </label>
            </div>
          ) : null}
        </div>

        {categoryUnknown ? null : (
          <details
            className={styles.filterPanel}
            open={detailsOpen}
            onToggle={(event) => handleDetailsToggle(event.currentTarget)}
          >
            <summary className={styles.filterSummary} tabIndex={isDesktop ? -1 : undefined}>
              Фильтры
              {activeCount > 0 ? (
                <span className={styles.filterCount}>{activeCount}</span>
              ) : null}
              <span className={styles.filterCaret} aria-hidden="true">
                <Caret />
              </span>
            </summary>

            <div className={`band ${styles.filterBody}`}>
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
                      autoComplete="off"
                      maxLength={9}
                      value={priceMinDraft}
                      onChange={(event) => handlePriceInput('min', event.target.value)}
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
                      autoComplete="off"
                      maxLength={9}
                      value={priceMaxDraft}
                      onChange={(event) => handlePriceInput('max', event.target.value)}
                    />
                    <span className="field-suffix">₽</span>
                  </span>
                </label>

                <label className="field">
                  <span className="field-label">Рейтинг</span>
                  <span className="select-wrap">
                    <select className="select" value={ratingValue} onChange={handleRatingChange}>
                      <option value="">любой</option>
                      {RATING_PRESETS.map((value) => (
                        <option key={value} value={String(value)}>
                          от {formatRating(value)}
                        </option>
                      ))}
                      {extraRating === null ? null : (
                        <option value={String(extraRating)}>
                          от {formatRating(extraRating)}
                        </option>
                      )}
                    </select>
                    <span className="select-caret" aria-hidden="true">
                      <Caret />
                    </span>
                  </span>
                </label>
              </div>
            </div>
          </details>
        )}

        <div
          className={styles.region}
          id="catalog"
          aria-busy={listings.isFetching ? true : undefined}
        >
          {content}
        </div>
      </section>
    </div>
  )
}
