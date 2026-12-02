import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '../ui/Button'

interface PaginationProps {
  page: number
  totalPages: number
  onChange: (page: number) => void
}

export function Pagination({ page, totalPages, onChange }: PaginationProps) {
  if (totalPages <= 1) return null

  return (
    <nav aria-label="Paginação" className="mt-4 flex items-center justify-between gap-3">
      <span className="text-sm text-ink-soft">
        Página {page + 1} de {totalPages}
      </span>
      <div className="flex gap-2">
        <Button variant="secondary" disabled={page === 0} onClick={() => onChange(page - 1)}>
          <ChevronLeft size={16} aria-hidden="true" />
          Anterior
        </Button>
        <Button variant="secondary" disabled={page >= totalPages - 1} onClick={() => onChange(page + 1)}>
          Próxima
          <ChevronRight size={16} aria-hidden="true" />
        </Button>
      </div>
    </nav>
  )
}
