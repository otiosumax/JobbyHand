import type { PriceUnit, Source } from '../api/types'

const rubFormat = new Intl.NumberFormat('ru-RU')
const dayMonth = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' })
const clock = new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' })

export const SOURCE_NAME: Record<Source, string> = {
  avito: 'Авито',
  profi: 'Профи.ру',
  yandex: 'Яндекс Услуги',
}

export const UNIT_NAME: Record<PriceUnit, string> = {
  service: 'за услугу',
  hour: 'за час',
  m2: 'за м²',
}

export function rub(value: number): string {
  return `${rubFormat.format(value)}\u00A0₽`
}

export function decimal(value: number): string {
  return value.toFixed(1).replace('.', ',')
}

export function plural(count: number, forms: [string, string, string]): string {
  const last = count % 10
  const lastTwo = count % 100
  if (last === 1 && lastTwo !== 11) return forms[0]
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return forms[1]
  return forms[2]
}

export function reviewsWord(count: number): string {
  return plural(count, ['отзыв', 'отзыва', 'отзывов'])
}

export function daysSince(iso: string): number {
  const diff = Date.now() - new Date(iso).getTime()
  return Math.max(0, Math.floor(diff / 86_400_000))
}

export function formatDate(iso: string): string {
  return dayMonth.format(new Date(iso))
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso)
  return `${dayMonth.format(date)}, ${clock.format(date)}`
}

export function formatUpdated(iso: string): string {
  const days = daysSince(iso)
  if (days === 0) return `сегодня, ${clock.format(new Date(iso))}`
  if (days === 1) return 'вчера'
  if (days < 30) return `${days} ${plural(days, ['день', 'дня', 'дней'])} назад`
  return formatDate(iso)
}

export function priceWithUnit(price: number, unit: PriceUnit | null): string {
  const unitLabel = unit ? ` ${UNIT_NAME[unit]}` : ''
  return `${rub(price)}${unitLabel}`
}

export function openLabel(source: Source): string {
  if (source === 'yandex') return 'Открыть в Яндекс Услугах'
  return `Открыть на ${SOURCE_NAME[source]}`
}
