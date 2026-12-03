import { BellRing, CalendarDays, Clock } from 'lucide-react'
import type { RequestMetricsData } from '@/types/request-progress.types'

export function RequestMetrics({ metrics }: { metrics?: RequestMetricsData }) {
  const formatDays = (val: number | null | undefined) =>
    val === null || val === undefined ? 'No disponible' : `${val} días`

  const formatCount = (val: number | null | undefined) =>
    val === null || val === undefined ? 'No disponible' : String(val)

  const items = [
    {
      label: 'Tiempo abierto',
      value: formatDays(metrics?.totalDaysOpen),
      Icon: CalendarDays,
    },
    {
      label: 'Tiempo en etapa actual',
      value: formatDays(metrics?.pendingDaysInCurrentStage),
      Icon: Clock,
    },
    {
      label: 'Seguimientos realizados',
      value: formatCount(metrics?.followupsCount),
      Icon: BellRing,
    },
  ]

  return (
    <div className="request-metrics">
      {items.map(({ label, value, Icon }) => (
        <div key={label} className="request-metric-card flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-medium text-[var(--text-secondary)]">
            <span>{label}</span>
            <Icon className="h-5 w-5 text-[var(--brand-primary)]" />
          </div>
          <div className="request-metric-value mt-2">{value}</div>
        </div>
      ))}
    </div>
  )
}
