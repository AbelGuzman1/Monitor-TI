import { ArrowLeft, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { ErrorState } from '@/components/ui/states'
import { RequestProgressStepper } from '@/components/requests/RequestProgressStepper'
import { CurrentStageCard } from '@/components/requests/CurrentStageCard'
import { RequestMetrics } from '@/components/requests/RequestMetrics'
import { RequestInformationPanel } from '@/components/requests/RequestInformationPanel'
import { RequestProgressSkeleton } from '@/components/requests/RequestProgressSkeleton'
import { RequestActivityTimeline } from '@/components/timeline/RequestActivityTimeline'
import {
  useRequestDetails,
  useRequestMetrics,
  useRequestProgress,
  useRequestTimeline,
} from '@/hooks/useRequestDetails'
import type { RequestStep } from '@/types/request-progress.types'

interface RequestDetailsPageProps {
  requestId: string
  onBack: () => void
}

export function RequestDetailsPage({
  requestId,
  onBack,
}: RequestDetailsPageProps) {
  const detailsQuery = useRequestDetails(requestId)
  const progressQuery = useRequestProgress(requestId)
  const timelineQuery = useRequestTimeline(requestId)
  const metricsQuery = useRequestMetrics(requestId)

  const isLoading =
    detailsQuery.isLoading ||
    progressQuery.isLoading ||
    timelineQuery.isLoading ||
    metricsQuery.isLoading

  const isError =
    detailsQuery.isError || progressQuery.isError || timelineQuery.isError

  const handleAction = (action: string, step: RequestStep) => {
    if (action === 'register_followup') {
      toast.success('Seguimiento solicitado', {
        description: `Se enviará la solicitud de seguimiento para la etapa "${step.title}" al backend.`,
      })
    } else if (action === 'view_document') {
      toast.info('Consultando documento', {
        description: 'Abriendo enlace administrativo autorizado en ZapSign.',
      })
    }
  }

  const handleRefresh = () => {
    detailsQuery.refetch()
    progressQuery.refetch()
    timelineQuery.refetch()
    metricsQuery.refetch()
  }

  if (isLoading) {
    return <RequestProgressSkeleton />
  }

  if (isError || !detailsQuery.data || !progressQuery.data) {
    return <ErrorState onRetry={handleRefresh} />
  }

  const info = detailsQuery.data
  const progress = progressQuery.data
  const currentStep = progress.steps.find((s) => s.id === progress.currentStageId)
  const isCompletedProcess = progress.steps.every(
    (s) => s.status === 'completed' || s.status === 'not_applicable'
  )

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      {/* Breadcrumb & Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--brand-secondary)] hover:underline cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Inicio / Solicitudes / {info.requestNumber}
          </button>
          <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
            {info.itemTitle}
          </h1>
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            {info.requestNumber}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleRefresh}>
            <RefreshCw className="h-4 w-4" />
            Actualizar información
          </Button>
        </div>
      </div>

      {/* Tarjeta Principal: Barra de progreso + Stepper + Etapa actual */}
      <section className="surface-card space-y-6">
        <RequestProgressStepper
          steps={progress.steps}
          progressPercentage={progress.progressPercentage}
          completedSteps={progress.completedSteps}
          requiredSteps={progress.requiredSteps}
          onAction={handleAction}
        />

        <CurrentStageCard
          currentStep={currentStep}
          isCompletedProcess={isCompletedProcess}
          onAction={handleAction}
        />
      </section>

      {/* 3 Tarjetas de indicadores */}
      <RequestMetrics metrics={metricsQuery.data} />

      {/* Timeline (68%) + Información del caso (32%) */}
      <div className="request-details-grid">
        <RequestActivityTimeline events={timelineQuery.data ?? []} />
        <RequestInformationPanel info={info} />
      </div>
    </div>
  )
}
