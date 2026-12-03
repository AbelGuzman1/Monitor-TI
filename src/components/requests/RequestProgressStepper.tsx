import * as React from 'react'
import {
  AlertCircle,
  Check,
  CircleCheck,
  ClipboardList,
  FileSignature,
  HelpCircle,
  Lock,
  Minus,
  Package,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react'
import { Sheet } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import type { RequestStep, StepStatus } from '@/types/request-progress.types'

const STAGE_ICONS: Record<string, typeof ClipboardList> = {
  request: ClipboardList,
  approval: ShieldCheck,
  preparation: Package,
  delivery: Truck,
  signature: FileSignature,
  closure: CircleCheck,
}

const STATUS_LABELS: Record<StepStatus, string> = {
  completed: 'Completado',
  active: 'En progreso',
  pending: 'Pendiente',
  overdue: 'Atrasado',
  blocked: 'Bloqueado',
  not_applicable: 'No aplica',
  cancelled: 'Cancelado',
  unknown: 'Sin confirmar',
}

function getStepIcon(step: RequestStep) {
  if (step.status === 'completed') return Check
  if (step.status === 'overdue') return AlertCircle
  if (step.status === 'blocked') return Lock
  if (step.status === 'not_applicable') return Minus
  if (step.status === 'cancelled') return X
  if (step.status === 'unknown') return HelpCircle
  return STAGE_ICONS[step.id] ?? ClipboardList
}

function formatStepDate(step: RequestStep): string {
  if (step.status === 'overdue' && step.elapsedDays !== null) {
    return `${step.elapsedDays} días`
  }
  if (step.completedAt) {
    return new Date(step.completedAt).toLocaleDateString('es-DO', {
      day: 'numeric',
      month: 'short',
    })
  }
  if (step.elapsedDays !== null && step.elapsedDays > 0) {
    return `${step.elapsedDays} días`
  }
  return '—'
}

interface RequestProgressStepperProps {
  steps: RequestStep[]
  progressPercentage: number | null
  completedSteps: number
  requiredSteps: number
  onAction?: (action: string, step: RequestStep) => void
}

export function RequestProgressStepper({
  steps,
  progressPercentage,
  completedSteps,
  requiredSteps,
  onAction,
}: RequestProgressStepperProps) {
  const [selectedStep, setSelectedStep] = React.useState<RequestStep | null>(null)
  const [isMobile, setIsMobile] = React.useState(false)

  React.useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const update = () => setIsMobile(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  const pctDisplay =
    progressPercentage !== null ? `${Math.round(progressPercentage)}%` : 'No disponible'

  return (
    <div className="space-y-6">
      {/* Barra de progreso general */}
      <div className="space-y-2.5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Progreso de la solicitud
            </h2>
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              {completedSteps} de {requiredSteps} etapas completadas
            </p>
          </div>
          <span className="progress-percentage">{pctDisplay}</span>
        </div>
        <div className="progress-track" role="progressbar" aria-valuenow={progressPercentage ?? 0} aria-valuemin={0} aria-valuemax={100}>
          <div
            className="progress-fill"
            style={{ width: `${Math.min(100, Math.max(0, progressPercentage ?? 0))}%` }}
          />
        </div>
      </div>

      {/* Stepper horizontal (móvil: vertical) */}
      <div
        className="request-stepper"
        style={{ '--step-count': steps.length } as React.CSSProperties}
        role="list"
        aria-label="Etapas de la solicitud"
      >
        {steps.map((step, index) => {
          const Icon = getStepIcon(step)
          const isCurrent = step.status === 'active' || step.status === 'overdue'
          const nextStep = steps[index + 1]
          const connectorClass =
            step.status === 'completed' && nextStep?.status === 'completed'
              ? 'is-completed'
              : step.status === 'completed' &&
                  (nextStep?.status === 'active' || nextStep?.status === 'overdue')
                ? 'is-active'
                : step.status === 'unknown'
                  ? 'is-dashed'
                  : 'is-pending'

          return (
            <div
              key={step.id}
              className="step-item relative"
              data-status={step.status}
              role="listitem"
            >
              <div className={`step-connector ${connectorClass}`} aria-hidden="true">
                <div className="step-connector-fill" />
              </div>

              <button
                type="button"
                className="step-circle"
                data-status={step.status}
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={`${step.title}: ${STATUS_LABELS[step.status]}`}
                onClick={() =>
                  setSelectedStep((prev) => (prev?.id === step.id ? null : step))
                }
              >
                {step.status === 'pending' ? (
                  <span className="text-[14px] font-semibold">{step.order}</span>
                ) : (
                  <Icon />
                )}
              </button>

              <div className="min-w-0">
                <p className="step-label">{step.title}</p>
                <p className="step-status">{STATUS_LABELS[step.status]}</p>
                <p className="step-date">{formatStepDate(step)}</p>
              </div>

              {/* Popover en escritorio */}
              {!isMobile && selectedStep?.id === step.id && (
                <div
                  role="dialog"
                  aria-label={`Detalle de ${step.title}`}
                  className="absolute top-[56px] z-30 w-[320px] max-w-[calc(100vw-32px)] rounded-[14px] border border-[var(--border-default)] bg-[var(--surface-primary)] p-4 text-left shadow-lg"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[var(--brand-primary)]">
                        {step.title}
                      </p>
                      <p className="text-xs font-medium text-[var(--text-secondary)]">
                        Estado: {STATUS_LABELS[step.status]}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedStep(null)}
                      className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                      aria-label="Cerrar detalle"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-[var(--text-secondary)]">
                    {step.source && (
                      <p>
                        <span className="font-medium text-[var(--text-primary)]">Plataforma:</span>{' '}
                        {step.source === 'zapsign'
                          ? 'ZapSign'
                          : step.source === 'servicenow'
                            ? 'ServiceNow'
                            : 'Support Hub'}
                      </p>
                    )}
                    {step.responsibleName && (
                      <p>
                        <span className="font-medium text-[var(--text-primary)]">Responsable:</span>{' '}
                        {step.responsibleName}
                      </p>
                    )}
                    {step.elapsedDays !== null && (
                      <p>
                        <span className="font-medium text-[var(--text-primary)]">Tiempo pendiente:</span>{' '}
                        {step.elapsedDays} días
                      </p>
                    )}
                    {step.blockingReason && (
                      <p className="rounded-lg bg-[var(--warning-background)] p-2 text-[var(--text-danger)]">
                        Motivo: {step.blockingReason}
                      </p>
                    )}
                  </div>

                  {step.availableActions.length > 0 && onAction && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {step.availableActions.map((act) => (
                        <Button
                          key={act}
                          size="sm"
                          variant={act === 'register_followup' ? 'default' : 'secondary'}
                          onClick={() => onAction(act, step)}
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
              )}
            </div>
          )
        })}
      </div>

      {/* Sheet en móvil */}
      {isMobile && (
        <Sheet
          open={Boolean(selectedStep)}
          onOpenChange={(open) => !open && setSelectedStep(null)}
          title={selectedStep?.title ?? ''}
          description={
            selectedStep ? `Estado: ${STATUS_LABELS[selectedStep.status]}` : undefined
          }
        >
          {selectedStep && (
            <div className="space-y-3 text-xs text-[var(--text-secondary)]">
              {selectedStep.description && <p>{selectedStep.description}</p>}
              {selectedStep.blockingReason && (
                <p className="rounded-lg bg-[var(--warning-background)] p-3 text-[var(--text-danger)]">
                  Motivo: {selectedStep.blockingReason}
                </p>
              )}
              {selectedStep.availableActions.length > 0 && onAction && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {selectedStep.availableActions.map((act) => (
                    <Button
                      key={act}
                      size="sm"
                      variant={act === 'register_followup' ? 'default' : 'secondary'}
                      onClick={() => onAction(act, selectedStep)}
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
          )}
        </Sheet>
      )}
    </div>
  )
}
