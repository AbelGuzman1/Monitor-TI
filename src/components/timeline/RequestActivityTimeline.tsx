import * as React from 'react'
import {
  AlertTriangle,
  ArrowUpCircle,
  BellRing,
  ChevronDown,
  CircleCheck,
  CircleX,
  ClipboardList,
  Clock,
  Eye,
  FileCheck,
  FilePlus,
  FileSignature,
  History,
  Mail,
  MessageSquare,
  Package,
  Phone,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldCheck,
  Truck,
  UserRound,
} from 'lucide-react'
import type { EventSource, RequestTimelineEvent } from '@/types/request-progress.types'

const EVENT_ICONS: Record<string, typeof ClipboardList> = {
  request_registered: ClipboardList,
  request_approved: ShieldCheck,
  assignee_assigned: UserRound,
  equipment_prepared: Package,
  equipment_delivered: Truck,
  document_created: FilePlus,
  document_sent: Send,
  document_viewed: Eye,
  signature_completed: FileCheck,
  signature_pending: FileSignature,
  reminder_sent: BellRing,
  phone_contact: Phone,
  email_sent: Mail,
  observation_added: MessageSquare,
  status_changed: RefreshCw,
  escalated: ArrowUpCircle,
  document_rejected: CircleX,
  document_expired: Clock,
  error: AlertTriangle,
  request_closed: CircleCheck,
  request_reopened: RotateCcw,
}

const SOURCE_LABEL: Record<EventSource, { text: string; colorClass: string }> = {
  zapsign: { text: 'ZapSign', colorClass: 'text-[#0033A0]' },
  servicenow: { text: 'ServiceNow', colorClass: 'text-[#4066B8]' },
  support_hub: { text: 'Support Hub', colorClass: 'text-[#515D73]' },
}

type TimelineFilter =
  | 'all'
  | 'servicenow'
  | 'zapsign'
  | 'support_hub'
  | 'followups'
  | 'status_changes'

const FILTER_OPTIONS: { id: TimelineFilter; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'servicenow', label: 'ServiceNow' },
  { id: 'zapsign', label: 'ZapSign' },
  { id: 'support_hub', label: 'Support Hub' },
  { id: 'followups', label: 'Seguimientos' },
  { id: 'status_changes', label: 'Cambios de estado' },
]

export function RequestActivityTimeline({
  events,
}: {
  events: RequestTimelineEvent[]
}) {
  const [filter, setFilter] = React.useState<TimelineFilter>('all')
  const [newestFirst, setNewestFirst] = React.useState(true)
  const [expandedIds, setExpandedIds] = React.useState<Record<string, boolean>>({})

  const filteredEvents = React.useMemo(() => {
    const list = events.filter((evt) => {
      if (filter === 'all') return true
      if (filter === 'servicenow' || filter === 'zapsign' || filter === 'support_hub') {
        return evt.source === filter
      }
      if (filter === 'followups') {
        return evt.type === 'reminder_sent' || evt.type === 'phone_contact' || evt.type === 'email_sent'
      }
      if (filter === 'status_changes') {
        return Boolean(evt.previousStatus || evt.currentStatus)
      }
      return true
    })

    const sorted = [...list].sort((a, b) => {
      const ta = new Date(a.occurredAt ?? a.detectedAt).getTime()
      const tb = new Date(b.occurredAt ?? b.detectedAt).getTime()
      return newestFirst ? tb - ta : ta - tb
    })

    return sorted
  }, [events, filter, newestFirst])

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <section className="surface-card space-y-5" aria-label="Trazabilidad de acontecimientos">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          Historial del caso
        </h2>
        <button
          type="button"
          onClick={() => setNewestFirst((v) => !v)}
          className="text-xs font-medium text-[var(--brand-secondary)] hover:underline cursor-pointer self-start sm:self-auto"
        >
          {newestFirst ? 'Más recientes primero' : 'Más antiguos primero'}
        </button>
      </div>

      {/* Filtros */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {FILTER_OPTIONS.map((opt) => {
          const active = filter === opt.id
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFilter(opt.id)}
              className={`h-8 shrink-0 rounded-[8px] px-3 text-[11px] font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[var(--brand-primary)] text-[var(--text-on-primary)]'
                  : 'bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {opt.label}
            </button>
          )
        })}
      </div>

      {filteredEvents.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <History className="h-8 w-8 text-[var(--text-secondary)] mb-2" />
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            Todavía no hay acontecimientos registrados
          </p>
        </div>
      ) : (
        <ol className="activity-timeline">
          {filteredEvents.map((evt) => {
            const Icon = EVENT_ICONS[evt.type] ?? ClipboardList
            const sourceMeta = SOURCE_LABEL[evt.source]
            const isExpanded = Boolean(expandedIds[evt.id])
            const markerClass =
              evt.type === 'error' || evt.type === 'document_rejected'
                ? 'is-critical'
                : evt.type === 'signature_pending' || evt.type === 'document_expired'
                  ? 'is-warning'
                  : ''

            return (
              <li
                key={evt.id}
                className={`timeline-event ${evt.isNew ? 'is-new' : ''}`}
              >
                <div className={`timeline-marker ${markerClass}`}>
                  <Icon />
                </div>

                <div className="timeline-event-content">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleExpand(evt.id)}
                      className="inline-flex items-center gap-1.5 text-left cursor-pointer group"
                      aria-expanded={isExpanded}
                    >
                      <span className="timeline-event-title group-hover:underline">
                        {evt.title}
                      </span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 text-[var(--text-secondary)] transition-transform duration-200 ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    <span className={`event-source ${sourceMeta.colorClass}`}>
                      {sourceMeta.text}
                    </span>
                  </div>

                  <p className="timeline-event-date">
                    {new Date(evt.occurredAt ?? evt.detectedAt).toLocaleString('es-DO', {
                      day: 'numeric',
                      month: 'long',
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </p>

                  {evt.description && (
                    <p className="timeline-event-description">{evt.description}</p>
                  )}

                  {isExpanded && (
                    <div className="mt-2.5 rounded-[10px] bg-[var(--surface-secondary)] p-3.5 text-xs space-y-1.5 text-[var(--text-secondary)]">
                      {evt.responsibleName && (
                        <p>
                          <span className="font-medium text-[var(--text-primary)]">
                            Responsable:
                          </span>{' '}
                          {evt.responsibleName}
                        </p>
                      )}
                      {evt.previousStatus && (
                        <p>
                          <span className="font-medium text-[var(--text-primary)]">
                            Estado anterior:
                          </span>{' '}
                          {evt.previousStatus}
                        </p>
                      )}
                      {evt.currentStatus && (
                        <p>
                          <span className="font-medium text-[var(--text-primary)]">
                            Estado nuevo:
                          </span>{' '}
                          {evt.currentStatus}
                        </p>
                      )}
                      {evt.result && (
                        <p>
                          <span className="font-medium text-[var(--text-primary)]">
                            Resultado:
                          </span>{' '}
                          {evt.result}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}
