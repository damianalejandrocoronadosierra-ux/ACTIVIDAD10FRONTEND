import type { AsyncStatus as RemoteStatus } from '../hooks/useTaskList';

interface AsyncStatusProps {
  status: RemoteStatus;
  errorMessage: string | null;
  emptyMessage?: string;
  onRetry?: () => void;
}

export function AsyncStatus({
  status,
  errorMessage,
  emptyMessage = 'No hay tareas que coincidan con los filtros actuales.',
  onRetry,
}: AsyncStatusProps) {
  if (status === 'loading') {
    return (
      <div role="status" aria-live="polite">
        <p>Cargando tareas desde la API...</p>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div role="alert">
        <p>{errorMessage || 'Error al cargar los datos.'}</p>
        {onRetry && (
          <button type="button" onClick={onRetry}>
            Reintentar
          </button>
        )}
      </div>
    );
  }

  if (status === 'empty') {
    return (
      <div role="status" aria-live="polite">
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return null;
}