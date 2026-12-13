import type { Source } from '../../api/types'
import { openLabel } from '../../lib/format'

type GoLinkProps = {
  id: number
  source: Source
  label?: string
  className?: string
}

export function GoLink({ id, source, label, className = 'go' }: GoLinkProps) {
  const text = label ?? 'Открыть'
  return (
    <a
      className={className}
      href={`/api/listings/${id}/go`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${openLabel(source)}, откроется в новой вкладке`}
    >
      {text}
    </a>
  )
}
