export type OperationalStatus =
  | 'pendiente'
  | 'en_proceso'
  | 'firmado'
  | 'completado'
  | 'observado'
  | 'vencido'

export type PriorityLevel = 'baja' | 'media' | 'alta' | 'critica'

export type SourceSystem = 'ZapSign' | 'ServiceNow' | 'SupportHub'

export interface IntegrationSyncStatus {
  system: 'ZapSign' | 'ServiceNow'
  status: 'sincronizado' | 'sincronizando' | 'error'
  lastSyncAt: string
  pendingItems: number
}

export interface DashboardKpi {
  id: string
  label: string
  value: string | number
  delta: string
  trend: 'up' | 'down' | 'neutral'
  description: string
}

export interface ActivitySeriesPoint {
  date: string
  solicitudes: number
  firmas: number
  completadas: number
}

export interface StatusDistributionPoint {
  status: string
  count: number
}

export interface SignatureDocument {
  assignee?: string
  id: string
  code: string
  title: string
  signerName: string
  signerEmail: string
  department: string
  status: OperationalStatus
  source: 'ZapSign'
  sentAt: string
  updatedAt: string
  dueAt: string
}

export interface SupportRequest {
  approvalRequired?: boolean
  approverName?: string | null
  completedAt?: string | null
  parentRequestNumber?: string
  tasks?: { number: string; title: string; assignee?: string }[]
  id: string
  ticketNumber: string
  title: string
  requester: string
  department: string
  assignee: string
  priority: PriorityLevel
  status: OperationalStatus
  source: 'ServiceNow'
  createdAt: string
  updatedAt: string
  slaTargetAt: string
}

export interface TraceabilityEvent {
  id: string
  entityCode: string
  entityTitle: string
  action: string
  actor: string
  source: SourceSystem
  timestamp: string
  details: string
  statusAfter: OperationalStatus
}

export interface Collaborator {
  id: string
  name: string
  email: string
  role: string
  department: string
  activeRequests: number
  pendingSignatures: number
  slaCompliance: number
  status: 'activo' | 'ausente'
}

export interface NotificationItem {
  id: string
  title: string
  message: string
  type: 'info' | 'warning' | 'error' | 'success'
  timestamp: string
  read: boolean
}

export interface DashboardOverview {
  kpis: DashboardKpi[]
  activitySeries: ActivitySeriesPoint[]
  statusDistribution: StatusDistributionPoint[]
  syncStatuses: IntegrationSyncStatus[]
  recentRequests: SupportRequest[]
  recentEvents: TraceabilityEvent[]
}
