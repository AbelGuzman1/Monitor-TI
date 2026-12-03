import { AlertCircle, CheckCircle, Clock, Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { RequestStep } from '@/types/request-progress.types'

interface CurrentStageCardProps {
  currentStep?: RequestStep
  isCompletedProcess?: boolean
  onAction?: (action: string, step: RequestStep) => void
}

export function CurrentStageCard({
  currentStep,
  isCompletedProcess = false,
  onAction,
}: CurrentStageCardProps) {
  if (isCompletedProcess || !currentStep) {
    return (
      <div className="current-stage-card">
        <div className="current-stage-icon bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]">
          <CheckCircle className="h-[26px] w-[26px]" />
        </div>
        <div className="space-y-1">
          <h3 className="current-stage-title">Solicitud completada</h3>
          <p className="current-stage-description">
            Todas las etapas requeridas han sido completadas y validadas.
          </p>
        </div>
      </div>
    )
  }

  const isOverdue = currentStep.status === 'overdue'
  const isBlocked = currentStep.status === 'blocked'
  const Icon = isBlocked ? Lock : isOverdue ? AlertCircle : Clock

  return (
    <div
      className={`current-stage-card ${
        isOverdue ? 'is-overdue' : isBlocked ? 'is-blocked' : ''
      }`}
    >
      <div
        className={`current-stage-icon ${
          isOverdue || isBlocked
            ? 'bg-[var(--brand-danger)]/15 text-[var(--text-danger)]'
            : 'bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]'
        }`}
      >
        <Icon className="h-[26px] w-[26px]" />
      </div>

      <div className="flex-1 space-y-2">
        <div>
          <h3 className="current-stage-title">
            {currentStep.description ?? `Etapa actual: ${currentStep.title}`}
          </h3>
          <p className="current-stage-description">
            {currentStep.elapsedDays !== null
              ? `Lleva ${currentStep.elapsedDays} días en esta etapa.`
              : 'En curso.'}
            {currentStep.blockingReason ? ` ${currentStep.blockingReason}` : ''}
          </p>
        </div>

        {currentStep.availableActions.length > 0 && onAction && (
          <div className="flex flex-wrap gap-2 pt-1">
            {currentStep.availableActions.map((act) => (
              <Button
                key={act}
                size="sm"
                variant={act === 'register_followup' ? 'default' : 'secondary'}
                onClick={() => onAction(act, currentStep)}
              >
                {act === 'register_followup'
                  ? 'Registrar seguimiento'
                  : act === 'view_document'
                    ? 'Ver documento'
                    : act}
              </Button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
