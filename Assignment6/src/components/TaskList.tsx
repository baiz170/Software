import type { Task } from '../core/types';

const priorityStyles: Record<string, string> = {
  Low: 'bg-slate-100 text-slate-700',
  Medium: 'bg-amber-100 text-amber-800',
  High: 'bg-red-100 text-red-700',
};

function formatDueDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

interface TaskListProps {
  tasks: Task[];
}

export default function TaskList({ tasks }: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <p className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
        No tasks yet. Add your first study task using the form.
      </p>
    );
  }

  return (
    <ul className="mt-4 space-y-3">
      {tasks.map((task) => (
        <li
          key={task.id}
          className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4"
        >
          <div className="min-w-0">
            <p className="truncate font-medium text-slate-900" title={task.title}>
              {task.title}
            </p>
            <p className="mt-0.5 text-sm text-slate-500">
              Due {formatDueDate(task.dueDate)}
            </p>
          </div>
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${priorityStyles[task.priority] ?? 'bg-slate-100 text-slate-700'}`}
          >
            {task.priority}
          </span>
        </li>
      ))}
    </ul>
  );
}
