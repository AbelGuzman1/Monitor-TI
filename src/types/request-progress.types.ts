export type StepStatus =
  | 'completed'
  | 'active'
  | 'pending'
  | 'overdue'
  | 'blocked'
  | 'not_applicable'
  | 'cancelled'
  | 'unknown'

export type EventSource = 'zapsign' | 'servicenow' | 'support_hub'

export interface RequestStep {
  id: string
  order: number
  title: string
  status: StepStatus
  required: boolean
  startedAt: string | null
  completedAt: string | null
  elapsedDays: number | null
  source: EventSource | null
  responsibleName: string | null
  description: string | null
  blockingReason: string | null
  availableActions: string[]
}

export interface RequestTimelineEvent {
  id: string
  type: string
  title: string
  description: string | null
  source: EventSource
  occurredAt: string | null
  detectedAt: string
  responsibleName: string | null
  previousStatus: string | null
  currentStatus: string | null
  result: string | null
  isNew?: boolean
  metadata?: Record<string, unknown>
}

export interface RequestProgress {
  requestId: string
  requestNumber: string
  progressPercentage: number | null
  completedSteps: number
  requiredSteps: number
  currentStageId: string | null
  steps: RequestStep[]
  lastSyncedAt: string | null
  isStale: boolean
}

export interface RequestCaseInfo {
  requestId: string
  requestNumber: string
  itemTitle: string
  collaboratorName: string
  department: string
  responsibleTechnician: string
  assignmentGroup: string
  createdAt: string
  serviceNowStatus: string
  documentStatus: string | null
  associatedDocument: string | null
  lastUpdatedAt: string
  serviceNowUrl: string | null
  zapSignUrl: string | null
}

export interface RequestMetricsData {
  totalDaysOpen: number | null
  pendingDaysInCurrentStage: number | null
  followupsCount: number | null
}
