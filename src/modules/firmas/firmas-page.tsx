import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import type { ColumnDef } from '@tanstack/react-table'
import { DataTable } from '@/components/shared/data-table'
import { StatusBadge } from '@/components/shared/status-badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorState } from '@/components/ui/states'
import { Sheet } from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import { supportHubService } from '@/services/support-hub.service'
import type { OperationalStatus, SignatureDocument } from '@/types/support-hub'

export function FirmasPage({ globalSearch }: { globalSearch: string }) {
  const [statusFilter, setStatusFilter] = React.useState<OperationalStatus | 'all'>('all')
  const [selected, setSelected] = React.useState<SignatureDocument | null>(null)

  const { data = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['signatures'],
    queryFn: () => supportHubService.getSignatures(),
  })

  const filtered = React.useMemo(() => {
    const q = globalSearch.trim().toLowerCase()
    return data.filter((item) => {
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter
      const matchesQuery =
        !q ||
        item.code.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.signerName.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q)
      return matchesStatus && matchesQuery
    })
  }, [data, globalSearch, statusFilter])

  const columns: ColumnDef<SignatureDocument, unknown>[] = [
    {
      accessorKey: 'code',
      header: 'Código',
      cell: ({ row }) => (
        <span className="font-semibold text-[var(--primary)]">
          {row.original.code}
        </span>
      ),
    },
    {
      accessorKey: 'title',
      header: 'Documento',
      cell: ({ row }) => (
        <span className="font-medium">{row.original.title}</span>
      ),
    },
    { accessorKey: 'signerName', header: 'Firmante' },
    { accessorKey: 'department', header: 'Departamento' },
    {
      accessorKey: 'status',
      header: 'Estado',
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      accessorKey: 'dueAt',
      header: 'Vencimiento',
      cell: ({ row }) =>
        new Date(row.original.dueAt).toLocaleDateString('es-DO'),
    },
  ]

  if (isLoading) return <Skeleton className="h-96 w-full rounded-xl" />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Firmas (ZapSign)</h1>
          <p className="text-xs text-[var(--muted-foreground)]">
            Control de documentos enviados a firma electrónica
          </p>
        </div>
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
          <option value="firmado">Firmado</option>
          <option value="vencido">Vencido</option>
        </select>
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        onRowClick={setSelected}
        onResetFilters={() => setStatusFilter('all')}
      />

      <Sheet
        open={Boolean(selected)}
        onOpenChange={(open) => !open && setSelected(null)}
        title={selected?.code ?? ''}
        description={selected?.title}
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-2">
              <StatusBadge status={selected.status} />
              <Badge variant="outline">{selected.source}</Badge>
            </div>
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-[var(--border)] p-4">
              <div>
                <span className="text-[var(--muted-foreground)]">Firmante</span>
                <p className="mt-0.5 font-medium">{selected.signerName}</p>
              </div>
              <div>
                <span className="text-[var(--muted-foreground)]">Correo</span>
                <p className="mt-0.5 font-medium">{selected.signerEmail}</p>
              </div>
              <div>
                <span className="text-[var(--muted-foreground)]">Departamento</span>
                <p className="mt-0.5 font-medium">{selected.department}</p>
              </div>
              <div>
                <span className="text-[var(--muted-foreground)]">Vencimiento</span>
                <p className="mt-0.5 font-medium">
                  {new Date(selected.dueAt).toLocaleString('es-DO')}
                </p>
              </div>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  )
}
