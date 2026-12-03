const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'https://localhost:7001/api/v1'

export const IS_MOCK_MODE =
  import.meta.env.VITE_USE_MOCK_DATA === 'true' ||
  import.meta.env.DEV && import.meta.env.VITE_USE_MOCK_DATA !== 'false'

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function apiFetch<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    credentials: 'include',
  })

  if (!response.ok) {
    throw new ApiError(
      `Error ${response.status} al consultar ${endpoint}`,
      response.status
    )
  }

  return response.json() as Promise<T>
}
