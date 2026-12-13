import { daysSince, formatUpdated } from '../../lib/format'

const STALE_DAYS = 30

type StaleNoteProps = {
  updatedAt: string
  className?: string
}

export function StaleNote({ updatedAt, className }: StaleNoteProps) {
  if (daysSince(updatedAt) < STALE_DAYS) return null

  return (
    <p className={className ? `card-body ${className}` : 'card-body'}>
      Обновлено {formatUpdated(updatedAt)}, объявление могло устареть
    </p>
  )
}
