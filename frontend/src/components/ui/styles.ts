import { cn } from '../../utils/cn'

export function inputStyles(invalid = false): string {
  return cn(
    'w-full rounded-lg border bg-raised px-3 py-2 text-sm text-ink placeholder:text-ink-faint transition-colors focus:outline-none focus:ring-2',
    invalid ? 'border-danger focus:ring-danger/30' : 'border-line-strong focus:border-accent focus:ring-accent/25',
  )
}
