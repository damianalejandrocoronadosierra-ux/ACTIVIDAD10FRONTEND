import type {
  ApiDataResponse,
  TaskListQuery,
  TaskListResponse,
} from '../models/api.types';
import type {
  CreateTaskInput,
  Task,
  UpdateTaskInput,
} from '../models/task.interface';
import { httpRequest } from './http.service';

export const taskApiService = {
  async listTasks(
    query: TaskListQuery,
    signal?: AbortSignal,
  ): Promise<TaskListResponse> {
    const params = new URLSearchParams();
    params.set('page', String(query.page));
    params.set('limit', String(query.limit));

    if (query.status) {
      params.set('status', query.status);
    }

    const trimmedSearch = query.search?.trim();
    if (trimmedSearch) {
      params.set('search', trimmedSearch);
    }

    if (query.sortBy) {
      params.set('sortBy', query.sortBy);
    }

    if (query.order) {
      params.set('order', query.order);
    }

    const queryString = params.toString();
    const path = queryString ? `/tasks?${queryString}` : '/tasks';
    return httpRequest<TaskListResponse>(path, { signal });
  },

  async getTaskById(id: string, signal?: AbortSignal): Promise<Task> {
    const response = await httpRequest<ApiDataResponse<Task>>(
      `/tasks/${encodeURIComponent(id)}`,
      { signal },
    );
    return response.data;
  },

  async createTask(input: CreateTaskInput): Promise<Task> {
    const response = await httpRequest<ApiDataResponse<Task>>('/tasks', {
      method: 'POST',
      body: {
        title: input.title.trim(),
      },
    });
    return response.data;
  },

  async updateTask(id: string, input: UpdateTaskInput): Promise<Task> {
    const payload: UpdateTaskInput = {};
    if (input.title !== undefined) {
      payload.title = input.title.trim();
    }
    if (input.status !== undefined) {
      payload.status = input.status;
    }

    const response = await httpRequest<ApiDataResponse<Task>>(
      `/tasks/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: payload,
      },
    );
    return response.data;
  },

  async deleteTask(id: string): Promise<void> {
    await httpRequest<void>(`/tasks/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};