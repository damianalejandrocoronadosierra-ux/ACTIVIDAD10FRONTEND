import type { Task } from '../models/task.interface';
import type {
  TaskSort,
  TaskViewOptions,
} from '../models/task-view.types';

const titleCollator = new Intl.Collator('es-MX', {
  sensitivity: 'base',
});

function toTimestamp(value?: string): number {
  if (!value) {
    return 0;
  }

  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function compareTasks(
  firstTask: Task,
  secondTask: Task,
  sortBy: TaskSort,
): number {
  switch (sortBy) {
    case 'created-desc':
      return (
        toTimestamp(secondTask.createdAt) - toTimestamp(firstTask.createdAt)
      );
    case 'title-asc':
      return titleCollator.compare(firstTask.title, secondTask.title);
    case 'updated-desc':
    default:
      return (
        toTimestamp(secondTask.updatedAt) - toTimestamp(firstTask.updatedAt)
      );
  }
}

export function getVisibleTasks(
  tasks: Task[],
  options: TaskViewOptions,
): Task[] {
  const normalizedQuery = options.query.trim().toLocaleLowerCase('es-MX');

  const filteredTasks = tasks.filter((task) => {
    const matchesQuery = task.title
      .toLocaleLowerCase('es-MX')
      .includes(normalizedQuery);
    const matchesFilter =
      options.filter === 'all' || task.status === options.filter;

    return matchesQuery && matchesFilter;
  });

  return [...filteredTasks].sort((firstTask, secondTask) =>
    compareTasks(firstTask, secondTask, options.sortBy),
  );
}