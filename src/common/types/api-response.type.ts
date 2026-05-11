export interface ApiResponse <T>{
    success: boolean
  data: T | null
  message: string
  timestamp: string
  path: string
}
export interface ApiErrorResponse {
  success: false
  data: null
  message: string
  error: string
  statusCode: number
  timestamp: string
  path: string
}
export interface PaginatedData<T> {
  items: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}