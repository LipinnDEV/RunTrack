import type { ReactNode } from 'react'

interface ChartCardProps {
  title: string
  subtitle: string
  children: ReactNode
}

export function ChartCard({ title, subtitle, children }: ChartCardProps) {
  return (
    <section className="animate-fade-up rounded-xl border border-line bg-surface p-4 sm:p-5">
      <h2 className="text-sm font-semibold text-ink">{title}</h2>
      <p className="mb-4 mt-0.5 text-xs text-ink-faint">{subtitle}</p>
      {children}
    </section>
  )
}
