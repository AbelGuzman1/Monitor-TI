import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import { Clock } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState, ErrorState } from '@/components/ui/states'
import { StatusBadge } from '@/components/shared/status-badge'
import { supportHubService } from '@/services/support-hub.service'
import type { SourceSystem } from '@/types/support-hub'

export function TrazabilidadPage({ globalSearch }: { globalSearch: string }) {
  const [sourceFilter, setSourceFilter] = React.useState<SourceSystem | 'all'>('all')

  const { data = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['traceability'],
    queryFn: () => supportHubService.getTraceabilityEvents(),
  })

  const filtered = React.useMemo(() => {
    const q = globalSearch.trim().toLowerCase()
    return data.filter((evt) => {
      const matchesSource = sourceFilter === 'all' || evt.source === sourceFilter
      const matchesQuery =
        !q ||
        evt.entityCode.toLowerCase().includes(q) ||
        evt.entityTitle.toLowerCase().includes(q) ||
        evt.action.toLowerCase().includes(q) ||
        evt.actor.toLowerCase().includes(q)
      return matchesSource && matchesQuery
    })
  }, [data, globalSearch, sourceFilter])

  if (isLoading) return <Skeleton className="h-96 w-full rounded-xl" />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Trazabilidad</h1>
          <p className="text-xs text-[var(--muted-foreground)]">
            Registro cronológico de eventos entre ZapSign, ServiceNow y Support Hub
          </p>
        </div>
        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value as SourceSystem | 'all')}
          aria-label="Filtrar por origen"
          className="h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium"
        >
          <option value="all">Todos los orígenes</option>
          <option value="ServiceNow">ServiceNow</option>
          <option value="ZapSign">ZapSign</option>
          <option value="SupportHub">Support Hub</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Sin eventos registrados"
          description="No hay acontecimientos que coincidan con el filtro aplicado."
          actionLabel="Limpiar filtro"
          onAction={() => setSourceFilter('all')}
        />
      ) : (
        <Card>
          <CardContent className="pt-6">
            <ol className="relative space-y-6 border-l border-[var(--border)] ml-3 pl-6">
              {filtered.map((evt) => (
                <li key={evt.id} className="relative">
                  <span className="absolute -left-[29px] top-1 h-3 w-3 rounded-full bg-[var(--brand-primary)] ring-4 ring-[var(--surface)]" />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[var(--primary)]">
                        {evt.entityCode}
                      </span>
                      <Badge variant="outline">{evt.source}</Badge>
                      <StatusBadge status={evt.statusAfter} />
                    </div>
                    <span className="flex items-center gap-1 text-xs text-[var(--muted-foreground)]">
                      <Clock className="h-3.5 w-3.5" />
                      {new Date(evt.timestamp).toLocaleString('es-DO')}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold">{evt.action}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    {evt.entityTitle} — {evt.details}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-[var(--muted-foreground)]">
                    Actor: {evt.actor}
                  </p>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
