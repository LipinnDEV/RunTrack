import { useState } from 'react'
import { Activity, ChevronLeft, ChevronRight, Gauge, Route, Ruler, SearchX, Timer, TrendingUp } from 'lucide-react'
import { StatCard } from '../components/dashboard/StatCard'
import { Button } from '../components/ui/Button'
import { EmptyState, ErrorState, LoadingBlock } from '../components/ui/Feedback'
import { Field } from '../components/ui/Field'
import { inputStyles } from '../components/ui/styles'
import { useAppData } from '../context/AppDataContext'
import { useStats } from '../hooks/useApi'
import { cn } from '../utils/cn'
import { formatDistance, formatDurationLong, formatPace, toISODate, todayISO } from '../utils/format'
import { firstDayIndex } from '../utils/labels'
import { describeRange, rangeFor, shiftReference } from '../utils/period'
import type { DateRange, PeriodKind } from '../utils/period'

const TABS: Array<{ kind: PeriodKind; label: string }> = [
  { kind: 'week', label: 'Semana' },
  { kind: 'month', label: 'Mês' },
  { kind: 'year', label: 'Ano' },
  { kind: 'custom', label: 'Personalizado' },
]

function lastDaysRange(days: number): DateRange {
  const end = new Date()
  const start = new Date(end.getFullYear(), end.getMonth(), end.getDate() - (days - 1))
  return { from: toISODate(start), to: toISODate(end) }
}

export default function StatsPage() {
  const { preferences } = useAppData()
  const firstDay = firstDayIndex(preferences.weekStartsOn)
  const [kind, setKind] = useState<PeriodKind>('month')
  const [reference, setReference] = useState(() => new Date())
  const [custom, setCustom] = useState<DateRange>(() => lastDaysRange(30))

  const range = kind === 'custom' ? custom : rangeFor(kind, reference, firstDay)
  const stats = useStats(range.from, range.to)
  const summary = stats.data
  const customInvalid = kind === 'custom' && (!custom.from || !custom.to || custom.from > custom.to)
  const canGoNext = kind !== 'custom' && range.to < todayISO()

  let content
  if (customInvalid) {
    content = <EmptyState icon={SearchX} title="Período inválido" description="Informe uma data inicial igual ou anterior à data final." />
  } else if (stats.error) {
    content = <ErrorState message={stats.error} onRetry={stats.reload} />
  } else if (!summary) {
    content = <LoadingBlock label="Calculando estatísticas…" />
  } else if (summary.runCount === 0) {
    content = (
      <EmptyState
        icon={SearchX}
        title="Sem corridas neste período"
        description="Escolha outro período ou registre uma corrida para ver os números."
      />
    )
  } else {
    content = (
      <div className={cn('grid grid-cols-2 gap-3 lg:grid-cols-3', stats.loading && 'opacity-60 transition-opacity')}>
        <StatCard icon={Route} label="Distância total" value={formatDistance(summary.totalDistanceKm)} />
        <StatCard icon={Activity} label="Corridas" value={summary.runCount} hint="no período" />
        <StatCard
          icon={Ruler}
          label="Distância média"
          value={summary.averageDistanceKm === null ? '—' : formatDistance(summary.averageDistanceKm)}
          hint="por corrida"
        />
        <StatCard
          icon={Gauge}
          label="Pace médio"
          value={summary.averagePaceSecondsPerKm === null ? '—' : formatPace(summary.averagePaceSecondsPerKm)}
          unit="min/km"
          hint="tempo total ÷ distância total"
        />
        <StatCard
          icon={TrendingUp}
          label="Maior distância"
          value={summary.longestRunKm === null ? '—' : formatDistance(summary.longestRunKm)}
        />
        <StatCard icon={Timer} label="Tempo total" value={formatDurationLong(summary.totalDurationSeconds)} />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <div role="tablist" aria-label="Tipo de período" className="inline-flex rounded-lg border border-line bg-surface p-1">
          {TABS.map((tab) => (
            <button
              key={tab.kind}
              type="button"
              role="tab"
              aria-selected={kind === tab.kind}
              onClick={() => setKind(tab.kind)}
              className={cn(
                'cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                kind === tab.kind ? 'bg-raised text-ink' : 'text-ink-soft hover:text-ink',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {kind !== 'custom' && (
          <div className="flex items-center gap-1">
            <Button variant="ghost" aria-label="Período anterior" onClick={() => setReference(shiftReference(kind, reference, -1))}>
              <ChevronLeft size={18} aria-hidden="true" />
            </Button>
            <span className="min-w-40 text-center text-sm font-medium text-ink">{describeRange(kind, range, reference)}</span>
            <Button
              variant="ghost"
              aria-label="Próximo período"
              disabled={!canGoNext}
              onClick={() => setReference(shiftReference(kind, reference, 1))}
            >
              <ChevronRight size={18} aria-hidden="true" />
            </Button>
          </div>
        )}
      </div>

      {kind === 'custom' && (
        <div className="grid max-w-md grid-cols-2 gap-3">
          <Field label="De" htmlFor="stats-from">
            <input
              id="stats-from"
              type="date"
              value={custom.from}
              max={custom.to || todayISO()}
              onChange={(event) => setCustom({ ...custom, from: event.target.value })}
              className={inputStyles()}
            />
          </Field>
          <Field label="Até" htmlFor="stats-to">
            <input
              id="stats-to"
              type="date"
              value={custom.to}
              min={custom.from || undefined}
              max={todayISO()}
              onChange={(event) => setCustom({ ...custom, to: event.target.value })}
              className={inputStyles()}
            />
          </Field>
        </div>
      )}

      {content}
    </div>
  )
}
