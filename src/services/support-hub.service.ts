import { apiFetch, IS_MOCK_MODE } from './api-client'
import {
  MOCK_COLLABORATORS,
  MOCK_DASHBOARD_OVERVIEW,
  MOCK_NOTIFICATIONS,
  MOCK_REQUESTS,
  MOCK_SIGNATURES,
  MOCK_TRACEABILITY,
} from '@/mocks/support-hub.mock'
import type {
  Collaborator,
  DashboardOverview,
  NotificationItem,
  SignatureDocument,
  SupportRequest,
  TraceabilityEvent,
} from '@/types/support-hub'

const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms))

export const supportHubService = {
  async getDashboardOverview(): Promise<DashboardOverview> {
    if (IS_MOCK_MODE) {
      await delay()
      return MOCK_DASHBOARD_OVERVIEW
    }
    return apiFetch<DashboardOverview>('/dashboard/overview')
  },

  async getSignatures(): Promise<SignatureDocument[]> {
    if (IS_MOCK_MODE) {
      await delay()
      return MOCK_SIGNATURES
    }
    return apiFetch<SignatureDocument[]>('/signatures')
  },

  async getRequests(): Promise<SupportRequest[]> {
    if (IS_MOCK_MODE) {
      await delay()
      return MOCK_REQUESTS
    }
    return apiFetch<SupportRequest[]>('/requests')
  },

  async getTraceabilityEvents(): Promise<TraceabilityEvent[]> {
    if (IS_MOCK_MODE) {
      await delay()
      return MOCK_TRACEABILITY
    }
    return apiFetch<TraceabilityEvent[]>('/traceability')
  },

  async getCollaborators(): Promise<Collaborator[]> {
    if (IS_MOCK_MODE) {
      await delay()
      return MOCK_COLLABORATORS
    }
    return apiFetch<Collaborator[]>('/collaborators')
  },

  async getNotifications(): Promise<NotificationItem[]> {
    if (IS_MOCK_MODE) {
      await delay(150)
      return MOCK_NOTIFICATIONS
    }
    return apiFetch<NotificationItem[]>('/notifications')
  },
}
