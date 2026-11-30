import type { FieldErrors, Priority, Task, TaskInput } from './types';
import { validateDueDate, validatePriority, validateTitle } from './validation';

export interface CreateTaskResult {
  ok: boolean;
  errors: FieldErrors;
  task?: Task;
}

export function validateTaskInput(input: TaskInput, now: Date = new Date()): FieldErrors {
  const errors: FieldErrors = {
    title: validateTitle(input.title),
    dueDate: validateDueDate(input.dueDate, now),
    priority: validatePriority(input.priority),
  };
  return removeUndefined(errors);
}

export function createTask(input: TaskInput, now: Date = new Date()): CreateTaskResult {
  const errors = validateTaskInput(input, now);
  const hasErrors = Boolean(errors.title || errors.dueDate || errors.priority);
  if (hasErrors) {
    return { ok: false, errors };
  }
  const task: Task = {
    id: createId(),
    title: input.title.trim(),
    dueDate: input.dueDate.trim(),
    priority: input.priority as Priority,
    createdAt: now.toISOString(),
  };
  return { ok: true, errors: {}, task };
}

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  fallbackCounter += 1;
  return `task-${Date.now()}-${fallbackCounter}-${Math.random().toString(36).slice(2, 10)}`;
}

let fallbackCounter = 0;

function removeUndefined(errors: FieldErrors): FieldErrors {
  const result: FieldErrors = {};
  if (errors.title) result.title = errors.title;
  if (errors.dueDate) result.dueDate = errors.dueDate;
  if (errors.priority) result.priority = errors.priority;
  return result;
}
