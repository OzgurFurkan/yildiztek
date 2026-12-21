export interface ApiResponse<T> {
  data: T
}

export interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: Pagination
}

export interface ApiError {
  error: {
    code: string
    message: string
  }
}
