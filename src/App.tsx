import { useState, type FormEvent } from 'react';
import { AsyncStatus } from './components/AsyncStatus';
import { TaskPagination } from './components/TaskPagination';
import { useTaskList } from './hooks/useTaskList';
import type { TaskSortField, SortOrder } from './models/api.types';
import type { Task, TaskStatus } from './models/task.interface';

export function App() {
  const {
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
  } = useTaskList({ page: 1, limit: 5 });

  const [newTitle, setNewTitle] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  async function handleCreateSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) {
      setActionError('Escribe un título para la tarea.');
      return;
    }

    setActionError(null);
    try {
      await createTask(trimmed);
      setNewTitle('');
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : 'No se pudo crear la tarea.',
      );
    }
  }

  function startEditing(task: Task) {
    setActionError(null);
    setEditingId(task.id);
    setEditingTitle(task.title);
  }

  function cancelEditing() {
    setEditingId(null);
    setEditingTitle('');
  }

  async function handleSaveEdit(taskId: string) {
    const trimmed = editingTitle.trim();
    if (!trimmed) {
      setActionError('El título no puede quedar vacío.');
      return;
    }

    setActionError(null);
    try {
      await renameTask(taskId, trimmed);
      setEditingId(null);
      setEditingTitle('');
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'No se pudo actualizar la tarea.',
      );
    }
  }

  async function handleToggle(task: Task) {
    setActionError(null);
    try {
      await toggleTaskStatus(task);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'No se pudo cambiar el estado.',
      );
    }
  }

  async function handleDelete(taskId: string) {
    setActionError(null);
    try {
      await deleteTask(taskId);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'No se pudo eliminar la tarea.',
      );
    }
  }

  function handleSortChange(value: string) {
    const [sortBy, order] = value.split(':') as [TaskSortField, SortOrder];
    if (sortBy && order) {
      setSorting(sortBy, order);
    }
  }

  return (
    <main>
      <header>
        <h1>Administrador de Tareas (API REST)</h1>
        <button
          type="button"
          onClick={reload}
          disabled={status === 'loading' || mutating}
        >
          Actualizar
        </button>
      </header>

      <section aria-label="Crear tarea">
        <form onSubmit={handleCreateSubmit}>
          <input
            type="text"
            placeholder="Nueva tarea..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            disabled={mutating}
          />
          <button type="submit" disabled={mutating}>
            Agregar
          </button>
        </form>
      </section>

      <section aria-label="Filtros y ordenamiento">
        <input
          type="search"
          placeholder="Buscar por título..."
          value={query.search ?? ''}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          aria-label="Filtrar por estado"
          value={query.status ?? ''}
          onChange={(e) => setStatusFilter(e.target.value as TaskStatus | '')}
        >
          <option value="">Todos los estados</option>
          <option value="pending">Pendientes</option>
          <option value="completed">Completadas</option>
        </select>

        <select
          aria-label="Ordenar tareas"
          value={`${query.sortBy ?? 'createdAt'}:${query.order ?? 'desc'}`}
          onChange={(e) => handleSortChange(e.target.value)}
        >
          <option value="createdAt:desc">Más recientes primero</option>
          <option value="createdAt:asc">Más antiguas primero</option>
          <option value="title:asc">Título (A - Z)</option>
          <option value="title:desc">Título (Z - A)</option>
        </select>
      </section>

      {actionError && (
        <div role="alert">
          <p>{actionError}</p>
        </div>
      )}

      <AsyncStatus
        status={status}
        errorMessage={errorMessage}
        onRetry={reload}
      />

      {status === 'success' && (
        <section aria-label="Lista de tareas">
          <ul>
            {tasks.map((task) => {
              const isEditing = editingId === task.id;
              return (
                <li key={task.id}>
                  {isEditing ? (
                    <>
                      <input
                        type="text"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        disabled={mutating}
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(task.id)}
                        disabled={mutating}
                      >
                        Guardar
                      </button>
                      <button
                        type="button"
                        onClick={cancelEditing}
                        disabled={mutating}
                      >
                        Cancelar
                      </button>
                    </>
                  ) : (
                    <>
                      <span>{task.title}</span>
                      <span>
                        {' '}
                        ({task.status === 'completed' ? 'Completada' : 'Pendiente'})
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggle(task)}
                        disabled={mutating}
                      >
                        {task.status === 'completed'
                          ? 'Marcar pendiente'
                          : 'Completar'}
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditing(task)}
                        disabled={mutating}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(task.id)}
                        disabled={mutating}
                      >
                        Eliminar
                      </button>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <TaskPagination
        meta={meta}
        disabled={status === 'loading' || mutating}
        onPageChange={setPage}
      />
    </main>
  );
}

export default App;