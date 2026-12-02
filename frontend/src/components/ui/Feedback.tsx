import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { LoaderCircle, TriangleAlert } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Button, buttonStyles } from './Button'

export function LoadingBlock({ label = 'Carregando…' }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-24 text-sm text-ink-soft">
      <LoaderCircle size={20} className="animate-spin text-accent" aria-hidden="true" />
      {label}
    </div>
  )
}

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="animate-fade-up flex flex-col items-center rounded-2xl border border-dashed border-line-strong px-6 py-16 text-center">
      <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-accent/10 text-accent">
        <Icon size={22} aria-hidden="true" />
      </div>
      <h2 className="text-base font-semibold text-ink">{title}</h2>
      <p className="mt-1.5 max-w-sm text-sm text-ink-soft">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

interface ErrorStateProps {
  message: string
  onRetry?: () => void
  backTo?: string
}

export function ErrorState({ message, onRetry, backTo }: ErrorStateProps) {
  return (
    <div role="alert" className="flex flex-col items-center rounded-2xl border border-danger/30 bg-danger/5 px-6 py-14 text-center">
      <TriangleAlert size={24} className="mb-3 text-danger" aria-hidden="true" />
      <p className="max-w-md text-sm text-ink">{message}</p>
      <div className="mt-5 flex gap-2">
        {onRetry && (
          <Button variant="secondary" onClick={onRetry}>
            Tentar novamente
          </Button>
        )}
        {backTo && (
          <Link to={backTo} className={buttonStyles('ghost')}>
            Voltar
          </Link>
        )}
      </div>
    </div>
  )
}
