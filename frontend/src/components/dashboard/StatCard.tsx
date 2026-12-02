import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  icon: LucideIcon
  label: string
  value: ReactNode
  unit?: string
  hint?: ReactNode
}

export function StatCard({ icon: Icon, label, value, unit, hint }: StatCardProps) {
  return (
    <div className="animate-fade-up rounded-xl border border-line bg-surface p-4">
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-ink-faint">
        <Icon size={15} className="text-accent" aria-hidden="true" />
        {label}
      </div>
      <div className="mt-2 text-2xl font-semibold tabular-nums tracking-tight text-ink">
        {value}
        {unit && <span className="ml-1.5 text-sm font-normal text-ink-soft">{unit}</span>}
      </div>
      {hint && <div className="mt-1 text-xs text-ink-soft">{hint}</div>}
    </div>
  )
}
