import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import type { RunFilters, RunLocation } from '../../types'
import { todayISO } from '../../utils/format'
import { Button } from '../ui/Button'
import { Field } from '../ui/Field'
import { inputStyles } from '../ui/styles'

interface RunFiltersBarProps {
  filters: RunFilters
  locations: RunLocation[]
  active: boolean
  onChange: (patch: Partial<RunFilters>) => void
  onClear: () => void
}

export function RunFiltersBar({ filters, locations, active, onChange, onClear }: RunFiltersBarProps) {
  const [draftSearch, setDraftSearch] = useState(filters.search)

  useEffect(() => {
    if (draftSearch === filters.search) return
    const timer = window.setTimeout(() => onChange({ search: draftSearch }), 400)
    return () => window.clearTimeout(timer)
  }, [draftSearch, filters.search, onChange])

  return (
    <section aria-label="Filtros" className="rounded-xl border border-line bg-surface p-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1.4fr_1fr_1fr]">
        <Field label="Buscar" htmlFor="filter-search">
          <div className="relative">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
            <input
              id="filter-search"
              type="search"
              value={draftSearch}
              onChange={(event) => setDraftSearch(event.target.value)}
              placeholder="Local ou observações"
              className={`${inputStyles()} pl-9`}
            />
          </div>
        </Field>

        <Field label="Local" htmlFor="filter-location">
          <select
            id="filter-location"
            value={filters.locationId}
            onChange={(event) => onChange({ locationId: event.target.value })}
            className={inputStyles()}
          >
            <option value="">Todos os locais</option>
            {locations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="De" htmlFor="filter-from">
          <input
            id="filter-from"
            type="date"
            value={filters.from}
            max={filters.to || todayISO()}
            onChange={(event) => onChange({ from: event.target.value })}
            className={inputStyles()}
          />
        </Field>

        <Field label="Até" htmlFor="filter-to">
          <input
            id="filter-to"
            type="date"
            value={filters.to}
            min={filters.from || undefined}
            max={todayISO()}
            onChange={(event) => onChange({ to: event.target.value })}
            className={inputStyles()}
          />
        </Field>
      </div>

      {active && (
        <div className="mt-3 flex justify-end">
          <Button
            variant="ghost"
            onClick={() => {
              setDraftSearch('')
              onClear()
            }}
          >
            Limpar filtros
          </Button>
        </div>
      )}
    </section>
  )
}
