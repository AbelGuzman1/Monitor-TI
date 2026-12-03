import { useQuery } from '@tanstack/react-query'
import { requestsService } from '@/services/requests.service'

export function useRequestDetails(requestId: string) {
  return useQuery({
    queryKey: ['request-details', requestId],
    queryFn: () => requestsService.getRequestDetails(requestId),
    enabled: Boolean(requestId),
  })
}

export function useRequestProgress(requestId: string) {
  return useQuery({
    queryKey: ['request-progress', requestId],
    queryFn: () => requestsService.getRequestProgress(requestId),
    enabled: Boolean(requestId),
  })
}

export function useRequestTimeline(requestId: string) {
  return useQuery({
    queryKey: ['request-timeline', requestId],
    queryFn: () => requestsService.getRequestTimeline(requestId),
    enabled: Boolean(requestId),
  })
}

export function useRequestMetrics(requestId: string) {
  return useQuery({
    queryKey: ['request-metrics', requestId],
    queryFn: () => requestsService.getRequestMetrics(requestId),
    enabled: Boolean(requestId),
  })
}
