import type { ReactNode } from 'react'

interface SettingsCardProps {
  title: string
  description: string
  children: ReactNode
}

export function SettingsCard({ title, description, children }: SettingsCardProps) {
  return (
    <section className="animate-fade-up rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <h2 className="text-base font-semibold text-ink">{title}</h2>
      <p className="mb-5 mt-1 text-sm text-ink-soft">{description}</p>
      {children}
    </section>
  )
}
