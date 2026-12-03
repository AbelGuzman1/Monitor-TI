import type { StepStatus } from '@/types/request-progress.types'

interface CompactStep {
  id: string
  title: string
  status: StepStatus
}

interface CompactRequestStepperProps {
  steps: CompactStep[]
  progressPercentage: number | null
  currentLabel?: string
}

const DOT_COLOR: Record<StepStatus, string> = {
  completed: 'bg-[var(--brand-primary)] border-[var(--brand-primary)]',
  active: 'bg-[var(--brand-secondary)] border-[var(--brand-primary)]',
  overdue: 'bg-[var(--brand-danger)] border-[var(--brand-danger)]',
  blocked: 'bg-[var(--warning-background)] border-[var(--brand-danger)]',
  pending: 'bg-[var(--surface-secondary)] border-[var(--connector-pending)]',
  not_applicable: 'bg-[var(--surface-secondary)] border-[var(--connector-pending)]',
  cancelled: 'bg-[var(--surface-secondary)] border-[var(--text-secondary)]',
  unknown: 'bg-[var(--surface-secondary)] border-dashed border-[var(--connector-pending)]',
}

export function CompactRequestStepper({
  steps,
  progressPercentage,
  currentLabel,
}: CompactRequestStepperProps) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <div className="flex items-center" style={{ width: '130px' }}>
          {steps.map((step, i) => (
            <div key={step.id} className="flex items-center flex-1 last:flex-none">
              <span
                title={`${step.title}`}
                className={`h-[14px] w-[14px] shrink-0 rounded-full border-2 ${DOT_COLOR[step.status]}`}
              />
              {i < steps.length - 1 && (
                <span
                  className={`h-[2px] flex-1 ${
                    step.status === 'completed'
                      ? 'bg-[var(--brand-primary)]'
                      : 'bg-[var(--connector-pending)]'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
        <span className="text-xs font-semibold text-[var(--brand-primary)] tabular-nums">
          {progressPercentage !== null ? `${Math.round(progressPercentage)}%` : '—'}
        </span>
      </div>
      {currentLabel && (
        <span className="text-[11px] text-[var(--text-secondary)]">
          {currentLabel}
        </span>
      )}
    </div>
  )
}
