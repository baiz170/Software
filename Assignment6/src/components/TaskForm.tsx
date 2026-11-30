import { useId, useState, type FormEvent } from 'react';
import type { FieldErrors, TaskInput } from '../core/types';

interface TaskFormProps {
  onSubmit: (input: TaskInput) => void;
  errors: FieldErrors;
  successMessage: string | null;
  priorities: string[];
}

const inputBaseClass =
  'w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:ring-2 focus:ring-emerald-500/40';

function fieldClass(hasError: boolean): string {
  return `${inputBaseClass} ${hasError ? 'border-red-400 focus:border-red-500' : 'border-slate-300 focus:border-emerald-500'}`;
}

function FieldError({ message, id }: { message?: string; id: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-xs font-medium text-red-600">
      {message}
    </p>
  );
}

export default function TaskForm({ onSubmit, errors, successMessage, priorities }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState('');
  const formId = useId();

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit({ title, dueDate, priority });
  };

  return (
    <form className="mt-5 space-y-4" onSubmit={handleFormSubmit} noValidate>
      <div>
        <label htmlFor={`${formId}-title`} className="block text-sm font-medium text-slate-700">
          Task title
        </label>
        <input
          id={`${formId}-title`}
          name="title"
          type="text"
          maxLength={120}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? `${formId}-title-error` : undefined}
          placeholder="e.g. Finish lab report"
          className={`mt-1 ${fieldClass(Boolean(errors.title))}`}
        />
        <FieldError message={errors.title} id={`${formId}-title-error`} />
      </div>

      <div>
        <label htmlFor={`${formId}-dueDate`} className="block text-sm font-medium text-slate-700">
          Due date
        </label>
        <input
          id={`${formId}-dueDate`}
          name="dueDate"
          type="date"
          value={dueDate}
          onChange={(event) => setDueDate(event.target.value)}
          aria-invalid={Boolean(errors.dueDate)}
          aria-describedby={errors.dueDate ? `${formId}-dueDate-error` : undefined}
          className={`mt-1 ${fieldClass(Boolean(errors.dueDate))}`}
        />
        <FieldError message={errors.dueDate} id={`${formId}-dueDate-error`} />
      </div>

      <div>
        <label htmlFor={`${formId}-priority`} className="block text-sm font-medium text-slate-700">
          Priority
        </label>
        <select
          id={`${formId}-priority`}
          name="priority"
          value={priority}
          onChange={(event) => setPriority(event.target.value)}
          aria-invalid={Boolean(errors.priority)}
          aria-describedby={errors.priority ? `${formId}-priority-error` : undefined}
          className={`mt-1 ${fieldClass(Boolean(errors.priority))}`}
        >
          <option value="">Select priority…</option>
          {priorities.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <FieldError message={errors.priority} id={`${formId}-priority-error`} />
      </div>

      <button
        type="submit"
        className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 active:scale-[0.98] sm:w-auto"
      >
        Add task
      </button>

      <div aria-live="polite">
        {successMessage && (
          <p className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">
            {successMessage}
          </p>
        )}
      </div>
    </form>
  );
}
