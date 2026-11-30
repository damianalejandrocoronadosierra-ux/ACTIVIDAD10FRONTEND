import type { Task, TaskStatus } from './task.interface';

export interface ApiDataResponse<T> {
  data: T;
}

export interface ApiErrorBody {
  message?: string;
  error?: string;
  details?: unknown;
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface TaskListResponse {
  data: Task[];
  meta?: PageMeta;
}

export type TaskSortField = 'createdAt' | 'updatedAt' | 'title' | 'status';
export type SortOrder = 'asc' | 'desc';

export interface TaskListQuery {
  page: number;
  limit: number;
  status?: TaskStatus | '';
  search?: string;
  sortBy?: TaskSortField;
  order?: SortOrder;
}