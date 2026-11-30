import { useCallback, useMemo, useState } from 'react';
import { createTask } from './core/taskService';
import type { FieldErrors, Task, TaskInput } from './core/types';
import { PRIORITIES } from './core/types';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = useCallback(
    (input: TaskInput) => {
      setSuccessMessage(null);
      const result = createTask(input);
      if (result.ok && result.task) {
        setTasks((previous) => [...previous, result.task!]);
        setErrors({});
        setSuccessMessage(`Task "${result.task.title}" added.`);
      } else {
        setErrors(result.errors);
      }
    },
    [],
  );

  const taskCount = useMemo(() => tasks.length, [tasks]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </span>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                Student Task Tracker
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Track your study tasks with a clear due date and priority.
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-8">
          <section aria-labelledby="add-task-heading">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <h2 id="add-task-heading" className="text-lg font-semibold text-slate-900">
                Add a task
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                All fields are required. Titles can be up to 100 characters and due dates must be in the future.
              </p>
              <TaskForm
                onSubmit={handleSubmit}
                errors={errors}
                successMessage={successMessage}
                priorities={[...PRIORITIES]}
              />
            </div>
          </section>

          <section aria-labelledby="task-list-heading">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-baseline justify-between">
                <h2 id="task-list-heading" className="text-lg font-semibold text-slate-900">
                  Your tasks
                </h2>
                <span className="text-sm text-slate-500">
                  {taskCount} {taskCount === 1 ? 'task' : 'tasks'}
                </span>
              </div>
              <TaskList tasks={tasks} />
            </div>
          </section>
        </div>
        <p className="mt-8 text-center text-xs text-slate-400">
          Tasks are stored in memory for this session and are not saved after the page reloads.
        </p>
      </main>
    </div>
  );
}
