import { matchPath, useLocation } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { useAppData } from '../context/AppDataContext'
import { pageTitles } from './navigation'

function resolveTitle(pathname: string): string {
  const match = pageTitles.find(({ path }) => matchPath({ path, end: true }, pathname))
  return match?.title ?? 'RunTrack'
}

export function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const { pathname } = useLocation()
  const { user } = useAppData()
  const name = user?.name

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-canvas/80 px-4 backdrop-blur sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Abrir menu"
        className="cursor-pointer rounded-md p-2 text-ink-soft hover:bg-raised hover:text-ink lg:hidden"
      >
        <Menu size={20} aria-hidden="true" />
      </button>

      <h1 className="flex-1 truncate text-lg font-semibold tracking-tight">{resolveTitle(pathname)}</h1>

      <div className="flex items-center gap-3" aria-label="Usuário">
        <span className="hidden text-sm text-ink-soft sm:block">{name ?? ''}</span>
        <div className="flex size-9 items-center justify-center rounded-full border border-line-strong bg-raised text-sm font-semibold text-accent">
          {name ? name.charAt(0).toUpperCase() : '·'}
        </div>
      </div>
    </header>
  )
}
