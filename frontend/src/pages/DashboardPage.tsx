import { Link } from 'react-router-dom'
import { Activity, CalendarDays, Footprints, Gauge, MapPin, Plus, Route, Timer, TrendingUp } from 'lucide-react'
import { BarSeriesChart } from '../components/charts/BarSeriesChart'
import { PaceChart } from '../components/charts/PaceChart'
import { buttonStyles } from '../components/ui/Button'
import { ChartCard } from '../components/dashboard/ChartCard'
import { RecentRuns } from '../components/dashboard/RecentRuns'
import { StatCard } from '../components/dashboard/StatCard'
import { EmptyState, ErrorState, LoadingBlock } from '../components/ui/Feedback'
import { useDashboard } from '../hooks/useApi'
import {
  formatDate,
  formatDayMonth,
  formatDistance,
  formatDurationLong,
  formatMonthLabel,
  formatPace,
} from '../utils/format'

const WEEKS_SUBTITLE = 'Últimas 12 semanas, de segunda a domingo'
const MONTHS_SUBTITLE = 'Últimos 12 meses'

function plural(count: number, singular: string, pluralForm: string): string {
  return `${count} ${count === 1 ? singular : pluralForm}`
}

export default function DashboardPage() {
  const dashboard = useDashboard()
  const data = dashboard.data

  if (dashboard.error) return <ErrorState message={dashboard.error} onRetry={dashboard.reload} />
  if (!data) return <LoadingBlock label="Carregando seu painel…" />

  const { summary, recentRuns, weekly, monthly, paceEvolution } = data
  const lastRun = recentRuns[0]

  if (summary.runCount === 0) {
    return (
      <EmptyState
        icon={Footprints}
        title="Registre sua primeira corrida"
        description="O painel mostra distância, pace e evolução calculados a partir das corridas que você cadastrar."
        action={
          <Link to="/corridas/nova" className={buttonStyles('primary')}>
            <Plus size={16} aria-hidden="true" />
            Registrar corrida
          </Link>
        }
      />
    )
  }

  const currentWeek = weekly[weekly.length - 1]
  const currentMonth = monthly[monthly.length - 1]
  const previousMonth = monthly[monthly.length - 2]

  const weeklyData = weekly.map((week) => ({ label: formatDayMonth(week.periodStart), value: week.distanceKm }))
  const monthlyDistance = monthly.map((month) => ({ label: formatMonthLabel(month.periodStart), value: month.distanceKm }))
  const monthlyCount = monthly.map((month) => ({ label: formatMonthLabel(month.periodStart), value: month.runCount }))
  const paceData = paceEvolution.map((point) => ({ label: formatDayMonth(point.date), pace: point.paceSecondsPerKm }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-ink-soft">Resumo de todas as corridas registradas</p>
        <Link to="/corridas/nova" className={buttonStyles('primary')}>
          <Plus size={16} aria-hidden="true" />
          Nova corrida
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={Route} label="Distância total" value={formatDistance(summary.totalDistanceKm)} />
        <StatCard icon={Activity} label="Corridas" value={summary.runCount} hint="registradas" />
        <StatCard
          icon={Gauge}
          label="Pace médio"
          value={summary.averagePaceSecondsPerKm === null ? '—' : formatPace(summary.averagePaceSecondsPerKm)}
          unit="min/km"
        />
        <StatCard icon={Timer} label="Tempo total" value={formatDurationLong(summary.totalDurationSeconds)} />
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        <StatCard
          icon={CalendarDays}
          label="Distância da semana"
          value={formatDistance(currentWeek.distanceKm)}
          hint={`${plural(currentWeek.runCount, 'corrida', 'corridas')} nesta semana`}
        />
        <StatCard
          icon={TrendingUp}
          label="Este mês"
          value={formatDistance(currentMonth.distanceKm)}
          hint={previousMonth ? `Mês anterior: ${formatDistance(previousMonth.distanceKm)}` : undefined}
        />
        {lastRun && (
          <StatCard
            icon={MapPin}
            label="Última corrida"
            value={formatDistance(lastRun.distanceKm)}
            hint={`${formatDate(lastRun.date)} · ${lastRun.location.name} · ${formatPace(lastRun.paceSecondsPerKm)} min/km`}
          />
        )}
      </div>

      <RecentRuns runs={recentRuns} />

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Distância por semana" subtitle={WEEKS_SUBTITLE}>
          <BarSeriesChart
            data={weeklyData}
            seriesName="Distância"
            ariaLabel="Gráfico de barras com a distância percorrida em cada uma das últimas 12 semanas"
            formatValue={formatDistance}
            tooltipLabelPrefix="Semana de "
          />
        </ChartCard>

        <ChartCard title="Distância por mês" subtitle={MONTHS_SUBTITLE}>
          <BarSeriesChart
            data={monthlyDistance}
            seriesName="Distância"
            ariaLabel="Gráfico de barras com a distância percorrida em cada um dos últimos 12 meses"
            formatValue={formatDistance}
          />
        </ChartCard>

        <ChartCard title="Evolução do pace" subtitle={`${paceEvolution.length === 1 ? 'Última corrida' : `Últimas ${paceEvolution.length} corridas`} · mais rápido no topo`}>
          <PaceChart data={paceData} ariaLabel="Gráfico de linha com o pace de cada uma das últimas corridas" />
        </ChartCard>

        <ChartCard title="Atividades registradas" subtitle={`${MONTHS_SUBTITLE}, corridas por mês`}>
          <BarSeriesChart
            data={monthlyCount}
            seriesName="Corridas"
            ariaLabel="Gráfico de barras com a quantidade de corridas em cada um dos últimos 12 meses"
            formatValue={(value) => String(value)}
            allowDecimals={false}
          />
        </ChartCard>
      </div>
    </div>
  )
}
