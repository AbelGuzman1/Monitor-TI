import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  FileCheck2,
  Loader2,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { OperationalStatus, PriorityLevel } from '@/types/support-hub'

const STATUS_CONFIG: Record<
  OperationalStatus,
  {
    label: string
    variant: 'default' | 'secondary' | 'destructive' | 'success' | 'warning'
    Icon: typeof Clock
  }
> = {
  pendiente: { label: 'Pendiente', variant: 'warning', Icon: Clock },
  en_proceso: { label: 'En proceso', variant: 'default', Icon: Loader2 },
  firmado: { label: 'Firmado', variant: 'success', Icon: FileCheck2 },
  completado: { label: 'Completado', variant: 'success', Icon: CheckCircle2 },
  observado: { label: 'Observado', variant: 'secondary', Icon: Eye },
  vencido: { label: 'Vencido', variant: 'destructive', Icon: AlertTriangle },
}

export function StatusBadge({ status }: { status: OperationalStatus }) {
  const { label, variant, Icon } = STATUS_CONFIG[status]
  return (
    <Badge variant={variant}>
      <Icon className="h-3 w-3" />
      <span>{label}</span>
    </Badge>
  )
}

const PRIORITY_CONFIG: Record<
  PriorityLevel,
  { label: string; variant: 'secondary' | 'default' | 'warning' | 'destructive' }
> = {
  baja: { label: 'Baja', variant: 'secondary' },
  media: { label: 'Media', variant: 'default' },
  alta: { label: 'Alta', variant: 'warning' },
  critica: { label: 'Crítica', variant: 'destructive' },
}

export function PriorityBadge({ priority }: { priority: PriorityLevel }) {
  const { label, variant } = PRIORITY_CONFIG[priority]
  return <Badge variant={variant}>{label}</Badge>
}
