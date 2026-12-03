import { Download } from 'lucide-react'
import { toast } from 'sonner'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'

const REPORTS = [
  {
    id: 'rep-sla',
    title: 'Informe Mensual de Cumplimiento SLA',
    description:
      'Consolidado de tiempos de respuesta y resolución en ServiceNow.',
    period: 'Noviembre 2026',
  },
  {
    id: 'rep-zapsign',
    title: 'Auditoría de Firmas Electrónicas (ZapSign)',
    description:
      'Detalle de documentos firmados, pendientes y vencidos por departamento.',
    period: 'Noviembre 2026',
  },
  {
    id: 'rep-ops',
    title: 'Productividad por Colaborador',
    description:
      'Distribución de carga operativa y casos escalados por especialista.',
    period: 'Últimos 30 días',
  },
]

export function InformesPage() {
  const handleExport = (title: string) => {
    toast.info('Generación de informe solicitada', {
      description: `El backend ASP.NET Core generará "${title}" con el logotipo oficial de Rica.`,
    })
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Informes</h1>
        <p className="text-xs text-[var(--muted-foreground)]">
          Reportes ejecutivos y operativos listos para exportación institucional
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {REPORTS.map((rep) => (
          <Card key={rep.id} className="flex flex-col justify-between">
            <CardHeader>
              <CardTitle>{rep.title}</CardTitle>
              <CardDescription>{rep.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between pt-2">
              <span className="text-xs font-medium text-[var(--muted-foreground)]">
                {rep.period}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleExport(rep.title)}
              >
                <Download className="h-3.5 w-3.5" />
                Exportar PDF
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
