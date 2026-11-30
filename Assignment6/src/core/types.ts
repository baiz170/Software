export const PRIORITIES = ['Low', 'Medium', 'High'] as const;

export type Priority = (typeof PRIORITIES)[number];

export interface TaskInput {
  title: string;
  dueDate: string;
  priority: string;
}

export interface Task {
  id: string;
  title: string;
  dueDate: string;
  priority: Priority;
  createdAt: string;
}

export interface FieldErrors {
  title?: string;
  dueDate?: string;
  priority?: string;
}
