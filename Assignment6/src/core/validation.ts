import { PRIORITIES, type Priority } from './types';

export const MAX_TITLE_LENGTH = 100;

export function validateTitle(rawTitle: string): string | undefined {
  const title = rawTitle.trim();
  if (title.length === 0) {
    return 'Task title is required.';
  }
  if (title.length > MAX_TITLE_LENGTH) {
    return `Task title must be ${MAX_TITLE_LENGTH} characters or fewer (currently ${title.length}).`;
  }
  return undefined;
}

export function validateDueDate(rawDate: string, now: Date = new Date()): string | undefined {
  if (!rawDate || rawDate.trim().length === 0) {
    return 'Due date is required.';
  }
  const parsed = parseDateOnly(rawDate.trim());
  if (!parsed) {
    return 'Due date must be a valid calendar date (YYYY-MM-DD).';
  }
  if (!isStrictlyInFuture(parsed, now)) {
    return 'Due date must be strictly in the future (tomorrow or later).';
  }
  return undefined;
}

export function validatePriority(rawPriority: string): string | undefined {
  if (!PRIORITIES.includes(rawPriority as Priority)) {
    return 'Priority must be exactly Low, Medium or High.';
  }
  return undefined;
}

function parseDateOnly(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function isStrictlyInFuture(dueDate: Date, now: Date): boolean {
  const tomorrow = startOfDay(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return dueDate.getTime() >= tomorrow.getTime();
}
