import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import type { ColumnDef } from '@tanstack/react-table'
import { DataTable } from '@/components/shared/data-table'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorState } from '@/components/ui/states'
import { supportHubService } from '@/services/support-hub.service'
import type { Collaborator } from '@/types/support-hub'

export function ColaboradoresPage({ globalSearch }: { globalSearch: string }) {
  const { data = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['collaborators'],
    queryFn: () => supportHubService.getCollaborators(),
  })

  const filtered = React.useMemo(() => {
    const q = globalSearch.trim().toLowerCase()
    if (!q) return data
    return data.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.role.toLowerCase().includes(q) ||
        c.department.toLowerCase().includes(q)
    )
  }, [data, globalSearch])

  const columns: ColumnDef<Collaborator, unknown>[] = [
    {
      accessorKey: 'name',
      header: 'Colaborador',
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.name}</p>
          <p className="text-xs text-[var(--muted-foreground)]">
            {row.original.email}
          </p>
        </div>
      ),
    },
    { accessorKey: 'role', header: 'Rol' },
    { accessorKey: 'department', header: 'Departamento' },
    { accessorKey: 'activeRequests', header: 'Solicitudes activas' },
    { accessorKey: 'pendingSignatures', header: 'Firmas pendientes' },
    {
      accessorKey: 'slaCompliance',
      header: 'Cumplimiento SLA',
      cell: ({ row }) => (
        <span className="font-semibold text-[var(--primary)]">
          {row.original.slaCompliance}%
        </span>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Estado',
      cell: ({ row }) => (
        <Badge
          variant={row.original.status === 'activo' ? 'success' : 'secondary'}
        >
          {row.original.status === 'activo' ? 'Activo' : 'Ausente'}
        </Badge>
      ),
    },
  ]

  if (isLoading) return <Skeleton className="h-96 w-full rounded-xl" />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Colaboradores</h1>
        <p className="text-xs text-[var(--muted-foreground)]">
          Carga operativa y desempeño SLA del equipo de soporte
        </p>
      </div>
      <DataTable data={filtered} columns={columns} />
    </div>
  )
}
