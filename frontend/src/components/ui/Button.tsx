import type { ButtonHTMLAttributes } from 'react'
import { LoaderCircle } from 'lucide-react'
import { cn } from '../../utils/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'

const base =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-canvas hover:bg-accent-strong',
  secondary: 'border border-line-strong bg-raised text-ink hover:bg-line',
  ghost: 'text-ink-soft hover:bg-raised hover:text-ink',
  danger: 'bg-danger text-canvas hover:brightness-110',
}

/** Classes de botão, reutilizáveis em <Link> para links com aparência de botão. */
export function buttonStyles(variant: ButtonVariant = 'primary'): string {
  return cn(base, variants[variant])
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  loading?: boolean
}

export function Button({ variant = 'primary', loading = false, disabled, className, children, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={cn(buttonStyles(variant), className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
}
