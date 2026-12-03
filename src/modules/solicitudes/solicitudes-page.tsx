import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import type { ColumnDef } from '@tanstack/react-table'
import { LayoutGrid, List } from 'lucide-react'
import { DataTable } from '@/components/shared/data-table'
import { SeguimientoPage } from '@/modules/seguimiento/seguimiento-page'
import { PriorityBadge, StatusBadge } from '@/components/shared/status-badge'
import { CompactRequestStepper } from '@/components/requests/CompactRequestStepper'
import { RequestDetailsPage } from '@/pages/requests/RequestDetailsPage'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorState } from '@/components/ui/states'
import { supportHubService } from '@/services/support-hub.service'
import type {
  OperationalStatus,
  PriorityLevel,
  SupportRequest,
} from '@/types/support-hub'

export function SolicitudesPage({ globalSearch }: { globalSearch: string }) {
  const [viewMode, setViewMode] = React.useState<'lista' | 'tablero'>('lista')
  const [statusFilter, setStatusFilter] = React.useState<OperationalStatus | 'all'>('all')
  const [priorityFilter, setPriorityFilter] = React.useState<PriorityLevel | 'all'>('all')
  const [selected, setSelected] = React.useState<SupportRequest | null>(null)

  const { data = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['requests'],
    queryFn: () => supportHubService.getRequests(),
  })

  const filtered = React.useMemo(() => {
    const q = globalSearch.trim().toLowerCase()
    return data.filter((item) => {
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter
      const matchesPriority =
        priorityFilter === 'all' || item.priority === priorityFilter
      const matchesQuery =
        !q ||
        item.ticketNumber.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.requester.toLowerCase().includes(q) ||
        item.assignee.toLowerCase().includes(q)
      return matchesStatus && matchesPriority && matchesQuery
    })
  }, [data, globalSearch, statusFilter, priorityFilter])

  const columns: ColumnDef<SupportRequest, unknown>[] = [
    {
      accessorKey: 'ticketNumber',
      header: 'Ticket',
      cell: ({ row }) => (
        <span className="font-semibold text-[var(--primary)]">
          {row.original.ticketNumber}
        </span>
      ),
    },
    {
      accessorKey: 'title',
      header: 'Asunto',
      cell: ({ row }) => <span className="font-medium">{row.original.title}</span>,
    },
    { accessorKey: 'department', header: 'Departamento' },
    { accessorKey: 'assignee', header: 'Responsable' },
    {
      accessorKey: 'priority',
      header: 'Prioridad',
      cell: ({ row }) => <PriorityBadge priority={row.original.priority} />,
    },
    {
      accessorKey: 'status',
      header: 'Progreso',
      cell: ({ row }) => {
        const st = row.original.status
        const pct =
          st === 'completado' ? 100 : st === 'en_proceso' ? 67 : st === 'observado' ? 50 : 33
        return (
          <CompactRequestStepper
            progressPercentage={pct}
            steps={[
              { id: '1', title: 'Solicitud', status: 'completed' },
              { id: '2', title: 'Aprobación', status: 'completed' },
              {
                id: '3',
                title: 'Preparación',
                status: pct >= 50 ? 'completed' : 'active',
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
                  st === 'completado'
                    ? 'completed'
                    : st === 'en_proceso'
                      ? 'overdue'
                      : 'pending',
              },
              {
                id: '6',
                title: 'Cierre',
                status: st === 'completado' ? 'completed' : 'pending',
              },
            ]}
          />
        )
      },
    },
    {
      accessorKey: 'status',
      id: 'status-badge',
      header: 'Estado',
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
  ]

  if (isLoading) return <Skeleton className="h-96 w-full rounded-xl" />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  if (selected) {
    return (
      <RequestDetailsPage
        requestId={selected.id}
        onBack={() => setSelected(null)}
      />
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">
            Solicitudes (ServiceNow)
          </h1>
          <p className="text-xs text-[var(--muted-foreground)]">
            Gestión de incidentes y requerimientos operativos
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg bg-[var(--surface-secondary)] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('lista')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium cursor-pointer ${
                viewMode === 'lista'
                  ? 'bg-[var(--brand-primary)] text-[var(--text-on-primary)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Lista
            </button>
            <button
              type="button"
              onClick={() => setViewMode('tablero')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium cursor-pointer ${
                viewMode === 'tablero'
                  ? 'bg-[var(--brand-primary)] text-[var(--text-on-primary)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Tablero
            </button>
          </div>
          <select
            value={priorityFilter}
            onChange={(e) =>
              setPriorityFilter(e.target.value as PriorityLevel | 'all')
            }
            aria-label="Filtrar por prioridad"
            className="h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium"
          >
            <option value="all">Todas las prioridades</option>
            <option value="critica">Crítica</option>
            <option value="alta">Alta</option>
            <option value="media">Media</option>
            <option value="baja">Baja</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as OperationalStatus | 'all')
            }
            aria-label="Filtrar por estado"
            className="h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium"
          >
            <option value="all">Todos los estados</option>
            <option value="pendiente">Pendiente</option>
            <option value="en_proceso">En proceso</option>
            <option value="observado">Observado</option>
            <option value="completado">Completado</option>
          </select>
        </div>
      </div>

      {viewMode === 'tablero' ? (
        <SeguimientoPage />
      ) : (
        <DataTable
          data={filtered}
          columns={columns}
          onRowClick={setSelected}
          onResetFilters={() => {
            setStatusFilter('all')
            setPriorityFilter('all')
          }}
        />
      )}
    </div>
  )
}
