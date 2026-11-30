import type { PageMeta } from '../models/api.types';

interface TaskPaginationProps {
  meta: PageMeta | null;
  disabled?: boolean;
  onPageChange: (page: number) => void;
}

export function TaskPagination({
  meta,
  disabled = false,
  onPageChange,
}: TaskPaginationProps) {
  if (!meta || meta.totalPages <= 1) {
    return null;
  }

  const hasPrev = meta.hasPreviousPage ?? meta.page > 1;
  const hasNext = meta.hasNextPage ?? meta.page < meta.totalPages;

  return (
    <nav aria-label="Paginación de tareas">
      <button
        type="button"
        disabled={disabled || !hasPrev}
        onClick={() => onPageChange(meta.page - 1)}
      >
        Anterior
      </button>

      <span>
        Página {meta.page} de {meta.totalPages} ({meta.total} en total)
      </span>

      <button
        type="button"
        disabled={disabled || !hasNext}
        onClick={() => onPageChange(meta.page + 1)}
      >
        Siguiente
      </button>
    </nav>
  );
}