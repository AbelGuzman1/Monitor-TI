import { AlertCircle, Inbox, RefreshCw } from 'lucide-react'
import { Button } from './button'

interface EmptyStateProps {
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-6 py-12 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--brand-blue-light)] text-[var(--brand-primary)] dark:bg-[var(--brand-primary)]/20 dark:text-[var(--brand-blue-light)]">
        <Inbox className="h-5 w-5" />
      </div>
      <h3 className="text-sm font-semibold text-[var(--foreground)]">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-[var(--muted-foreground)]">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  )
}

interface ErrorStateProps {
  title?: string
  description?: string
  onRetry?: () => void
}

export function ErrorState({
  title = 'No se pudo cargar la información',
  description = 'Ocurrió un error al comunicarse con el servidor. Verifica la conexión e intenta nuevamente.',
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-[var(--brand-secondary)]/30 bg-[var(--brand-peach-light)]/40 px-6 py-10 text-center dark:bg-[var(--brand-secondary)]/10">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--brand-peach-light)] text-[var(--brand-secondary)] dark:bg-[var(--brand-secondary)]/20">
        <AlertCircle className="h-5 w-5" />
      </div>
      <h3 className="text-sm font-semibold text-[var(--foreground)]">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-[var(--muted-foreground)]">
        {description}
      </p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          <RefreshCw className="h-3.5 w-3.5" />
          Reintentar
        </Button>
      )}
    </div>
  )
}
