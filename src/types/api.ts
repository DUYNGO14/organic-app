export interface ApiResponse<T = unknown> {
  success: true;
  code: string | number;
  message: string;
  data: T;
}

export interface PaginatedData<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export type PaginatedResponse<T> = ApiResponse<PaginatedData<T>>;
export type SimpleResponse<T> = ApiResponse<T>;

export type ApiErrorMessage = string | string[];

export interface ApiError {
  message: ApiErrorMessage;
  error: {
    code: string;
    message: ApiErrorMessage;
  };
  statusCode: number;
  requestId: string;
  timestamp: string;
  path: string;
  method: string;
}
