import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FileSignature,
  RefreshCw,
  ShieldAlert,
  Ticket,
} from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorState } from '@/components/ui/states'
import { Sheet } from '@/components/ui/sheet'
import { PriorityBadge, StatusBadge } from '@/components/shared/status-badge'
import { CompactRequestStepper } from '@/components/requests/CompactRequestStepper'
import { supportHubService } from '@/services/support-hub.service'
import type { ModuleId } from '@/components/layout/app-shell'
import type { SupportRequest } from '@/types/support-hub'

function AnimatedValue({ value }: { value: string | number }) {
  const [display, setDisplay] = React.useState(value)

  React.useEffect(() => {
    if (typeof value !== 'number') {
      setDisplay(value)
      return
    }
    const start = 0
    const duration = 500
    const startTime = performance.now()
    let raf = 0

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(start + (value - start) * eased))
      if (progress < 1) raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value])

  return <>{display}</>
}

const DONUT_COLORS = ['#0033A0', '#4066B8', '#1D4ED8', '#515D73', '#F4313F']

const BOTTLENECK_DATA = {
  promedio: [
    { stage: 'Registro de solicitud', days: 0.4, delayed: false },
    { stage: 'Aprobación', days: 1.1, delayed: false },
    { stage: 'Preparación', days: 1.6, delayed: false },
    { stage: 'Entrega', days: 0.8, delayed: false },
    { stage: 'Firma del documento', days: 4.2, delayed: true },
    { stage: 'Cierre', days: 0.5, delayed: false },
  ],
  mediana: [
    { stage: 'Registro de solicitud', days: 0.3, delayed: false },
    { stage: 'Aprobación', days: 0.9, delayed: false },
    { stage: 'Preparación', days: 1.4, delayed: false },
    { stage: 'Entrega', days: 0.7, delayed: false },
    { stage: 'Firma del documento', days: 3.5, delayed: true },
    { stage: 'Cierre', days: 0.4, delayed: false },
  ],
  atrasados: [
    { stage: 'Registro de solicitud', days: 1.0, delayed: false },
    { stage: 'Aprobación', days: 2.3, delayed: false },
    { stage: 'Preparación', days: 2.8, delayed: false },
    { stage: 'Entrega', days: 1.5, delayed: false },
    { stage: 'Firma del documento', days: 6.4, delayed: true },
    { stage: 'Cierre', days: 1.2, delayed: false },
  ],
}

const PRIORITY_INBOX = [
  {
    id: 'pri-1',
    title: 'ZS-2026-1039 — Acta de Entrega de Equipo',
    reason: 'Firma atrasada en ZapSign',
    elapsed: '5 días',
    Icon: FileSignature,
    critical: true,
  },
  {
    id: 'pri-2',
    title: 'INC-48291 — Falla en terminal de despacho',
    reason: 'Incidente crítico pendiente de resolución',
    elapsed: '4 horas',
    Icon: AlertTriangle,
    critical: true,
  },
  {
    id: 'pri-3',
    title: 'ZS-2026-1042 — Acuerdo de Nivel de Servicio',
    reason: 'Seguimiento pendiente programado',
    elapsed: '2 días',
    Icon: Clock,
    critical: false,
  },
]

const KPI_ICONS = [Ticket, FileSignature, CheckCircle2, ShieldAlert]
const KPI_TARGETS: ModuleId[] = ['solicitudes', 'firmas', 'informes', 'solicitudes']

export function InicioPage({
  onNavigate,
}: {
  onNavigate?: (module: ModuleId) => void
}) {
  const [selectedRequest, setSelectedRequest] =
    React.useState<SupportRequest | null>(null)
  const [period, setPeriod] = React.useState<'7d' | '30d'>('7d')
  const [bottleneckMode, setBottleneckMode] = React.useState<
    'promedio' | 'mediana' | 'atrasados'
  >('promedio')

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['dashboard-overview'],
    queryFn: () => supportHubService.getDashboardOverview(),
  })

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[140px] w-full rounded-[14px]" />
          ))}
        </div>
        <div className="grid gap-5 lg:grid-cols-12">
          <Skeleton className="h-80 lg:col-span-7 rounded-[16px]" />
          <Skeleton className="h-80 lg:col-span-5 rounded-[16px]" />
        </div>
      </div>
    )
  }

  if (isError || !data) {
    return <ErrorState onRetry={() => refetch()} />
  }

  const totalDistribution = data.statusDistribution.reduce(
    (acc, cur) => acc + cur.count,
    0
  )
  const bottlenecks = BOTTLENECK_DATA[bottleneckMode]
  const maxDays = Math.max(...bottlenecks.map((b) => b.days), 1)

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
            Resumen Operativo
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Seguimiento consolidado de ServiceNow y ZapSign en Support Hub
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {data.syncStatuses.map((sync) => (
            <div
              key={sync.system}
              className="flex items-center gap-2 rounded-lg border border-[var(--border-default)] bg-[var(--surface-primary)] px-3 py-1.5 text-xs"
            >
              {sync.status === 'sincronizado' ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5 animate-spin text-[var(--brand-primary)]" />
              )}
              <span className="font-medium">{sync.system}</span>
              <span className="text-[var(--text-secondary)]">
                • {sync.lastSyncAt}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 4 KPI Cards (~140px, 20px padding, 36x36 icon container) */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {data.kpis.map((kpi, idx) => {
          const Icon = KPI_ICONS[idx % KPI_ICONS.length]
          const targetModule = KPI_TARGETS[idx % KPI_TARGETS.length]
          return (
            <Card
              key={kpi.id}
              onClick={() => onNavigate?.(targetModule)}
              className="min-h-[140px] rounded-[14px] p-5 flex flex-col justify-between cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  {kpi.label}
                </span>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--brand-primary)]">
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <div className="text-[30px] leading-none font-bold tracking-tight text-[var(--text-primary)] tabular-nums">
                <AnimatedValue value={kpi.value} />
              </div>
              <div className="flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)]">
                {kpi.trend === 'up' && (
                  <ArrowUpRight className="h-3.5 w-3.5 text-emerald-600" />
                )}
                {kpi.trend === 'down' && (
                  <ArrowDownRight className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
                )}
                <span>{kpi.delta}</span>
              </div>
            </Card>
          )
        })}
      </div>

      {/* Actividad operativa (7 cols) + Distribución Dona (5 cols) */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Actividad operativa</CardTitle>
              <CardDescription>
                Solicitudes ingresadas, firmas y casos completados
              </CardDescription>
            </div>
            <div className="flex rounded-lg bg-[var(--surface-secondary)] p-0.5 text-xs">
              {(['7d', '30d'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`rounded-md px-2.5 py-1 font-medium cursor-pointer ${
                    period === p
                      ? 'bg-[var(--brand-primary)] text-[var(--text-on-primary)]'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {p === '7d' ? '7 días' : '30 días'}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.activitySeries}>
                <defs>
                  <linearGradient id="ricaBlue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0033A0" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#0033A0" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="ricaSec" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4066B8" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#4066B8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border-default)"
                  vertical={false}
                />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: 'var(--text-secondary)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: 'var(--text-secondary)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--surface-primary)',
                    borderColor: 'var(--border-default)',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="solicitudes"
                  name="Solicitudes"
                  stroke="#0033A0"
                  strokeWidth={2.5}
                  fill="url(#ricaBlue)"
                  animationDuration={700}
                />
                <Area
                  type="monotone"
                  dataKey="firmas"
                  name="Firmas"
                  stroke="#4066B8"
                  strokeWidth={2.5}
                  fill="url(#ricaSec)"
                  animationDuration={700}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Distribución por estado</CardTitle>
            <CardDescription>
              Carga actual consolidada por estado operativo
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row items-center gap-4">
            <div className="relative h-[220px] w-[220px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.statusDistribution}
                    dataKey="count"
                    nameKey="status"
                    innerRadius={64}
                    outerRadius={88}
                    paddingAngle={3}
                    animationDuration={800}
                  >
                    {data.statusDistribution.map((entry, index) => (
                      <Cell
                        key={entry.status}
                        fill={DONUT_COLORS[index % DONUT_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-[var(--text-primary)]">
                  {totalDistribution}
                </span>
                <span className="text-[11px] text-[var(--text-secondary)]">
                  Total
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2 text-xs">
              {data.statusDistribution.map((item, idx) => {
                const pct = Math.round((item.count / totalDistribution) * 100)
                return (
                  <div
                    key={item.status}
                    className="flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{
                          backgroundColor:
                            DONUT_COLORS[idx % DONUT_COLORS.length],
                        }}
                      />
                      <span className="text-[var(--text-primary)]">
                        {item.status}
                      </span>
                    </div>
                    <span className="font-semibold text-[var(--text-secondary)] tabular-nums">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cuellos de botella (7 cols) + Requieren tu atención (5 cols) */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Tiempo por etapa</CardTitle>
              <CardDescription>
                Dónde se detienen más las solicitudes
              </CardDescription>
            </div>
            <div className="flex rounded-lg bg-[var(--surface-secondary)] p-0.5 text-[11px]">
              {(
                [
                  { id: 'promedio', label: 'Promedio' },
                  { id: 'mediana', label: 'Mediana' },
                  { id: 'atrasados', label: 'Atrasados' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setBottleneckMode(m.id)}
                  className={`rounded-md px-2.5 py-1 font-medium cursor-pointer ${
                    bottleneckMode === m.id
                      ? 'bg-[var(--brand-primary)] text-[var(--text-on-primary)]'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {bottlenecks.map((item) => {
              const widthPct = Math.round((item.days / maxDays) * 100)
              return (
                <div key={item.stage} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--text-primary)]">
                      {item.stage}
                    </span>
                    <span
                      className={`font-semibold tabular-nums ${
                        item.delayed
                          ? 'text-[var(--text-danger)]'
                          : 'text-[var(--brand-primary)]'
                      }`}
                    >
                      {item.days} días
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-[6px] bg-[var(--surface-secondary)]">
                    <div
                      className="h-full rounded-[6px] transition-all duration-650"
                      style={{
                        width: `${widthPct}%`,
                        backgroundColor: item.delayed ? '#F4313F' : '#0033A0',
                      }}
                    />
                  </div>
                </div>
              )
            })}

            <div className="border-t border-[var(--border-default)] pt-3 text-xs">
              <p className="font-semibold text-[var(--text-primary)]">
                Hallazgo del período
              </p>
              <p className="mt-0.5 text-[var(--text-secondary)]">
                El mayor tiempo de espera se concentra en{' '}
                <span className="font-medium text-[var(--text-danger)]">
                  Firma del documento
                </span>
                , representando la principal oportunidad de mejora en SLA.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Requieren tu atención</CardTitle>
            <CardDescription>
              Bandeja prioritaria ordenada por criticidad
            </CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-[var(--border-default)]">
            {PRIORITY_INBOX.map((item) => {
              const Icon = item.Icon
              return (
                <div
                  key={item.id}
                  className="flex min-h-[64px] items-center justify-between gap-3 py-2.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        item.critical
                          ? 'bg-[var(--warning-background)] text-[var(--text-danger)]'
                          : 'bg-[var(--surface-secondary)] text-[var(--brand-primary)]'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                        {item.title}
                      </p>
                      <p className="truncate text-[11px] text-[var(--text-secondary)]">
                        {item.reason}
                      </p>
                    </div>
                  </div>
                  <Badge variant={item.critical ? 'destructive' : 'warning'}>
                    {item.elapsed}
                  </Badge>
                </div>
              )
            })}
          </CardContent>
        </Card>
      </div>

      {/* Solicitudes recientes con Stepper compacto + Historial */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Solicitudes recientes</CardTitle>
            <CardDescription>
              Progreso resumido por etapas y acceso al detalle
            </CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-[var(--border-default)]">
            {data.recentRequests.map((req) => {
              const pct =
                req.status === 'completado'
                  ? 100
                  : req.status === 'en_proceso'
                    ? 67
                    : 33
              return (
                <button
                  key={req.id}
                  type="button"
                  onClick={() => setSelectedRequest(req)}
                  className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-between py-3 px-2 rounded-lg text-left hover:bg-[var(--surface-alt)] transition-colors cursor-pointer"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[var(--brand-primary)]">
                        {req.ticketNumber}
                      </span>
                      <PriorityBadge priority={req.priority} />
                    </div>
                    <p className="mt-1 truncate text-sm font-medium text-[var(--text-primary)]">
                      {req.title}
                    </p>
                  </div>
                  <CompactRequestStepper
                    progressPercentage={pct}
                    steps={[
                      { id: '1', title: 'Solicitud', status: 'completed' },
                      { id: '2', title: 'Aprobación', status: 'completed' },
                      {
                        id: '3',
                        title: 'Preparación',
                        status: pct >= 67 ? 'completed' : 'active',
                      },
                      {
                        id: '4',
                        title: 'Entrega',
                        status: pct >= 67 ? 'completed' : 'pending',
                      },
                      {
                        id: '5',
                        title: 'Firma',
                        status:
                          req.status === 'completado' ? 'completed' : 'overdue',
                      },
                      {
                        id: '6',
                        title: 'Cierre',
                        status:
                          req.status === 'completado' ? 'completed' : 'pending',
                      },
                    ]}
                  />
                </button>
              )
            })}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Historial cronológico</CardTitle>
            <CardDescription>
              Últimos acontecimientos registrados en la plataforma
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ol className="activity-timeline">
              {data.recentEvents.map((evt) => (
                <li key={evt.id} className="timeline-event">
                  <div className="timeline-marker">
                    <Clock />
                  </div>
                  <div className="timeline-event-content">
                    <div className="flex items-center justify-between gap-2">
                      <span className="timeline-event-title">
                        {evt.entityCode} — {evt.action}
                      </span>
                      <span className="event-source text-[var(--brand-primary)]">
                        {evt.source}
                      </span>
                    </div>
                    <p className="timeline-event-date">
                      {new Date(evt.timestamp).toLocaleTimeString('es-DO', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                    <p className="timeline-event-description">{evt.details}</p>
                  </div>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>

      {/* Slide-over Detail Panel */}
      <Sheet
        open={Boolean(selectedRequest)}
        onOpenChange={(open) => !open && setSelectedRequest(null)}
        title={selectedRequest?.ticketNumber ?? ''}
        description={selectedRequest?.title}
      >
        {selectedRequest && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-2">
              <StatusBadge status={selectedRequest.status} />
              <PriorityBadge priority={selectedRequest.priority} />
              <Badge variant="outline">{selectedRequest.source}</Badge>
            </div>
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-[var(--border-default)] p-4 text-xs">
              <div>
                <span className="text-[var(--text-secondary)]">Solicitante</span>
                <p className="font-medium mt-0.5">{selectedRequest.requester}</p>
              </div>
              <div>
                <span className="text-[var(--text-secondary)]">Departamento</span>
                <p className="font-medium mt-0.5">{selectedRequest.department}</p>
              </div>
              <div>
                <span className="text-[var(--text-secondary)]">Responsable</span>
                <p className="font-medium mt-0.5">{selectedRequest.assignee}</p>
              </div>
              <div>
                <span className="text-[var(--text-secondary)]">Objetivo SLA</span>
                <p className="font-medium mt-0.5">
                  {new Date(selectedRequest.slaTargetAt).toLocaleString('es-DO')}
                </p>
              </div>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  )
}
