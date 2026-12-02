import { Activity, CalendarDays, LayoutDashboard, Plus, Settings, Sigma, Target } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}

export const navItems: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/corridas', label: 'Corridas', icon: Activity, end: true },
  { to: '/corridas/nova', label: 'Nova corrida', icon: Plus },
  { to: '/calendario', label: 'Calendário', icon: CalendarDays },
  { to: '/estatisticas', label: 'Estatísticas', icon: Sigma },
  { to: '/metas', label: 'Metas', icon: Target },
]

export const footerNavItems: NavItem[] = [{ to: '/configuracoes', label: 'Configurações', icon: Settings }]

export const pageTitles = [
  { path: '/', title: 'Dashboard' },
  { path: '/corridas', title: 'Corridas' },
  { path: '/corridas/nova', title: 'Nova corrida' },
  { path: '/corridas/:id/editar', title: 'Editar corrida' },
  { path: '/calendario', title: 'Calendário' },
  { path: '/estatisticas', title: 'Estatísticas' },
  { path: '/metas', title: 'Metas' },
  { path: '/configuracoes', title: 'Configurações' },
]
