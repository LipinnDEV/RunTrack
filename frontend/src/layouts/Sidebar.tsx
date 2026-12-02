import { NavLink } from 'react-router-dom'
import { X } from 'lucide-react'
import { cn } from '../utils/cn'
import { Logo } from './Logo'
import { footerNavItems, navItems } from './navigation'
import type { NavItem } from './navigation'

interface SidebarProps {
  open: boolean
  onClose: () => void
}

function SidebarLink({ to, label, icon: Icon, end }: NavItem) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
          isActive ? 'bg-raised text-ink' : 'text-ink-soft hover:bg-raised/60 hover:text-ink',
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon size={18} className={isActive ? 'text-accent' : undefined} aria-hidden="true" />
          {label}
        </>
      )}
    </NavLink>
  )
}

export function Sidebar({ open, onClose }: SidebarProps) {
  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          'fixed inset-0 z-30 bg-black/60 backdrop-blur-sm transition-opacity lg:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-line bg-canvas transition-transform duration-200 lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="text-lg font-semibold tracking-tight">
              Run<span className="text-accent">Track</span>
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar menu"
            className="cursor-pointer rounded-md p-1.5 text-ink-soft hover:bg-raised hover:text-ink lg:hidden"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Navegação principal" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => (
            <SidebarLink key={item.to} {...item} />
          ))}
        </nav>

        <div className="space-y-1 border-t border-line px-3 py-3">
          {footerNavItems.map((item) => (
            <SidebarLink key={item.to} {...item} />
          ))}
        </div>
      </aside>
    </>
  )
}
