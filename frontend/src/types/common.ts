export interface Paging {
  page: number;
  pageSize: number;
  total: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  paging: Paging;
}

export interface ApiError {
  statusCode: number;
  message: string | string[];
  error: string;
}
