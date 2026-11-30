import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  PageMeta,
  TaskListQuery,
  TaskSortField,
  SortOrder,
} from '../models/api.types';
import type { Task, TaskStatus } from '../models/task.interface';
import { HttpError } from '../services/http.service';
import { taskApiService } from '../services/task.api.service';

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'empty' | 'error';

const DEFAULT_QUERY: TaskListQuery = {
  page: 1,
  limit: 5,
  status: '',
  search: '',
  sortBy: 'createdAt',
  order: 'desc',
};

function getErrorMessage(error: unknown): string {
  if (error instanceof HttpError) {
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Ocurrió un error inesperado al comunicarse con la API.';
}

export function useTaskList(initialQuery: Partial<TaskListQuery> = {}) {
  const [query, setQuery] = useState<TaskListQuery>({
    ...DEFAULT_QUERY,
    ...initialQuery,
  });
  const [tasks, setTasks] = useState<Task[]>([]);
  const [meta, setMeta] = useState<PageMeta | null>(null);
  const [status, setStatus] = useState<AsyncStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [mutating, setMutating] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchTasks = useCallback(async (targetQuery: TaskListQuery) => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setStatus('loading');
    setErrorMessage(null);

    try {
      const response = await taskApiService.listTasks(
        targetQuery,
        controller.signal,
      );
      if (controller.signal.aborted) return;

      const nextTasks = response.data ?? [];
      setTasks(nextTasks);
      setMeta(response.meta ?? null);
      setStatus(nextTasks.length === 0 ? 'empty' : 'success');
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
      if (controller.signal.aborted) return;

      setErrorMessage(getErrorMessage(error));
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    void fetchTasks(query);

    return () => {
      abortControllerRef.current?.abort();
    };
  }, [fetchTasks, query]);

  const reload = useCallback(() => {
    void fetchTasks(query);
  }, [fetchTasks, query]);

  const setSearch = useCallback((search: string) => {
    setQuery((prev) => ({ ...prev, search, page: 1 }));
  }, []);

  const setStatusFilter = useCallback((taskStatus: TaskStatus | '') => {
    setQuery((prev) => ({ ...prev, status: taskStatus, page: 1 }));
  }, []);

  const setSorting = useCallback((sortBy: TaskSortField, order: SortOrder) => {
    setQuery((prev) => ({ ...prev, sortBy, order, page: 1 }));
  }, []);

  const setPage = useCallback((page: number) => {
    setQuery((prev) => ({ ...prev, page: Math.max(1, page) }));
  }, []);

  const createTask = useCallback(
    async (title: string) => {
      const cleanTitle = title.trim();
      if (!cleanTitle) return;

      setMutating(true);
      setErrorMessage(null);
      try {
        await taskApiService.createTask({ title: cleanTitle });
        const resetQuery: TaskListQuery = { ...query, page: 1 };
        setQuery(resetQuery);
        await fetchTasks(resetQuery);
      } catch (error) {
        const message = getErrorMessage(error);
        setErrorMessage(message);
        throw error;
      } finally {
        setMutating(false);
      }
    },
    [fetchTasks, query],
  );

  const toggleTaskStatus = useCallback(
    async (task: Task) => {
      const nextStatus: TaskStatus =
        task.status === 'pending' ? 'completed' : 'pending';

      setMutating(true);
      setErrorMessage(null);
      try {
        await taskApiService.updateTask(task.id, { status: nextStatus });
        await fetchTasks(query);
      } catch (error) {
        const message = getErrorMessage(error);
        setErrorMessage(message);
        throw error;
      } finally {
        setMutating(false);
      }
    },
    [fetchTasks, query],
  );

  const renameTask = useCallback(
    async (taskId: string, title: string) => {
      const cleanTitle = title.trim();
      if (!cleanTitle) return;

      setMutating(true);
      setErrorMessage(null);
      try {
        await taskApiService.updateTask(taskId, { title: cleanTitle });
        await fetchTasks(query);
      } catch (error) {
        const message = getErrorMessage(error);
        setErrorMessage(message);
        throw error;
      } finally {
        setMutating(false);
      }
    },
    [fetchTasks, query],
  );

  const deleteTask = useCallback(
    async (taskId: string) => {
      setMutating(true);
      setErrorMessage(null);
      try {
        await taskApiService.deleteTask(taskId);
        const shouldGoPrevPage =
          tasks.length === 1 && query.page > 1;
        const nextQuery: TaskListQuery = shouldGoPrevPage
          ? { ...query, page: query.page - 1 }
          : query;

        setQuery(nextQuery);
        await fetchTasks(nextQuery);
      } catch (error) {
        const message = getErrorMessage(error);
        setErrorMessage(message);
        throw error;
      } finally {
        setMutating(false);
      }
    },
    [fetchTasks, query, tasks.length],
  );

  return {
    tasks,
    meta,
    query,
    status,
    errorMessage,
    mutating,
    reload,
    setSearch,
    setStatusFilter,
    setSorting,
    setPage,
    createTask,
    toggleTaskStatus,
    renameTask,
    deleteTask,
  };
}