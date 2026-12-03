import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge, PriorityBadge } from '@/components/shared/status-badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorState } from '@/components/ui/states'
import { supportHubService } from '@/services/support-hub.service'

export function SeguimientoPage() {
  const { data: requests = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['requests'],
    queryFn: () => supportHubService.getRequests(),
  })

  if (isLoading) return <Skeleton className="h-96 w-full rounded-xl" />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  const columns: { key: string; title: string; statuses: string[] }[] = [
    { key: 'pendiente', title: 'Pendientes', statuses: ['pendiente'] },
    { key: 'en_proceso', title: 'En proceso', statuses: ['en_proceso'] },
    { key: 'observado', title: 'Observados', statuses: ['observado'] },
    { key: 'completado', title: 'Completados', statuses: ['completado'] },
  ]

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Seguimiento</h1>
        <p className="text-xs text-[var(--muted-foreground)]">
          Tablero operativo por etapa de atención
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {columns.map((col) => {
          const items = requests.filter((r) => col.statuses.includes(r.status))
          return (
            <Card key={col.key} className="bg-[var(--muted)]/30">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center justify-between text-xs uppercase tracking-wider text-[var(--muted-foreground)]">
                  <span>{col.title}</span>
                  <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--foreground)] border border-[var(--border)]">
                    {items.length}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 shadow-xs space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--primary)]">
                        {item.ticketNumber}
                      </span>
                      <PriorityBadge priority={item.priority} />
                    </div>
                    <p className="text-xs font-medium leading-snug">
                      {item.title}
                    </p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-[var(--muted-foreground)]">
                        {item.assignee}
                      </span>
                      <StatusBadge status={item.status} />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
