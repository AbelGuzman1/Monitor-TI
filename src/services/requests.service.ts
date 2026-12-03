import { apiFetch, IS_MOCK_MODE } from './api-client'
import {
  DEMO_REQUEST_CASE_INFO,
  DEMO_REQUEST_METRICS,
  DEMO_REQUEST_PROGRESS,
  DEMO_TIMELINE_EVENTS,
} from '@/mocks/request-progress.mock'
import type {
  RequestCaseInfo,
  RequestMetricsData,
  RequestProgress,
  RequestTimelineEvent,
} from '@/types/request-progress.types'

const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms))

export const requestsService = {
  async getRequestDetails(id: string): Promise<RequestCaseInfo> {
    if (IS_MOCK_MODE) {
      await delay()
      return { ...DEMO_REQUEST_CASE_INFO, requestId: id }
    }
    return apiFetch<RequestCaseInfo>(`/requests/${id}`)
  },

  async getRequestProgress(id: string): Promise<RequestProgress> {
    if (IS_MOCK_MODE) {
      await delay()
      return { ...DEMO_REQUEST_PROGRESS, requestId: id }
    }
    return apiFetch<RequestProgress>(`/requests/${id}/progress`)
  },

  async getRequestTimeline(id: string): Promise<RequestTimelineEvent[]> {
    if (IS_MOCK_MODE) {
      await delay()
      return DEMO_TIMELINE_EVENTS
    }
    return apiFetch<RequestTimelineEvent[]>(`/requests/${id}/timeline`)
  },

  async getRequestMetrics(id: string): Promise<RequestMetricsData> {
    if (IS_MOCK_MODE) {
      await delay()
      return DEMO_REQUEST_METRICS
    }
    return apiFetch<RequestMetricsData>(`/requests/${id}/metrics`)
  },

  async registerFollowup(payload: {
    requestId: string
    note: string
  }): Promise<{ ok: boolean }> {
    if (IS_MOCK_MODE) {
      await delay(200)
      return { ok: true }
    }
    return apiFetch<{ ok: boolean }>('/followups', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },
}
