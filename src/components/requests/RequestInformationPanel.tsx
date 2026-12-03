import { ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { RequestCaseInfo } from '@/types/request-progress.types'

export function RequestInformationPanel({ info }: { info: RequestCaseInfo }) {
  const rows = [
    { label: 'Número RITM', value: info.requestNumber },
    { label: 'Artículo', value: info.itemTitle },
    { label: 'Colaborador', value: info.collaboratorName },
    { label: 'Departamento', value: info.department },
    { label: 'Técnico responsable', value: info.responsibleTechnician },
    { label: 'Grupo de asignación', value: info.assignmentGroup },
    {
      label: 'Fecha de creación',
      value: new Date(info.createdAt).toLocaleDateString('es-DO'),
    },
    { label: 'Estado ServiceNow', value: info.serviceNowStatus },
    {
      label: 'Estado documental',
      value: info.documentStatus ?? 'No hay un documento asociado a esta solicitud',
    },
    {
      label: 'Documento asociado',
      value: info.associatedDocument ?? 'No disponible',
    },
    {
      label: 'Última actualización',
      value: new Date(info.lastUpdatedAt).toLocaleString('es-DO'),
    },
  ]

  return (
    <aside className="surface-card space-y-5">
      <h2 className="text-sm font-semibold text-[var(--text-primary)]">
        Información del caso
      </h2>

      <dl className="space-y-3 text-xs">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex flex-col gap-0.5 border-b border-[var(--border-default)] pb-2 last:border-b-0 last:pb-0"
          >
            <dt className="text-[var(--text-secondary)]">{row.label}</dt>
            <dd className="font-medium text-[var(--text-primary)]">{row.value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col gap-2 pt-2">
        {info.serviceNowUrl && (
          <Button
            variant="secondary"
            className="w-full justify-between"
            onClick={() => window.open(info.serviceNowUrl!, '_blank', 'noopener,noreferrer')}
          >
            <span>Abrir en ServiceNow</span>
            <ExternalLink className="h-4 w-4" />
          </Button>
        )}
        {info.zapSignUrl && (
          <Button
            variant="secondary"
            className="w-full justify-between"
            onClick={() => window.open(info.zapSignUrl!, '_blank', 'noopener,noreferrer')}
          >
            <span>Abrir en ZapSign</span>
            <ExternalLink className="h-4 w-4" />
          </Button>
        )}
      </div>
    </aside>
  )
}
