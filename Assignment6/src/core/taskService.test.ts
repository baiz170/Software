import { describe, expect, it } from 'vitest';
import { createTask, validateTaskInput } from './taskService';
import type { Task, TaskInput } from './types';

const NOW = new Date(2026, 10, 30, 12, 0, 0); // 2026-11-30 12:00, fixed clock
const FUTURE = '2026-12-15';
const PAST = '2026-11-01';
const TODAY = '2026-11-30';

function input(overrides: Partial<TaskInput> = {}): TaskInput {
  return { title: 'Finish lab report', dueDate: FUTURE, priority: 'Low', ...overrides };
}

function makeTasks(count: number): Task[] {
  const tasks: Task[] = [];
  for (let i = 0; i < count; i += 1) {
    const result = createTask(input({ title: `Task ${i + 1}` }), NOW);
    if (result.task) tasks.push(result.task);
  }
  return tasks;
}

describe('T1: valid title, future date, Low priority', () => {
  it('adds the task with trimmed title and correct fields', () => {
    const result = createTask(input({ title: '  Finish lab report  ' }), NOW);
    expect(result.ok).toBe(true);
    expect(result.errors).toEqual({});
    expect(result.task).toBeDefined();
    expect(result.task?.title).toBe('Finish lab report');
    expect(result.task?.dueDate).toBe(FUTURE);
    expect(result.task?.priority).toBe('Low');
  });
});

describe('T2: empty or whitespace-only title', () => {
  it.each([
    ['empty string', ''],
    ['whitespace only', '   '],
    ['tab and newline', '\t\n'],
  ])('rejects %s', (_label, badTitle) => {
    const result = createTask(input({ title: badTitle }), NOW);
    expect(result.ok).toBe(false);
    expect(result.task).toBeUndefined();
    expect(result.errors.title).toContain('required');
  });
});

describe('T3: title longer than 100 characters', () => {
  it('rejects a 101-character title', () => {
    const longTitle = 'a'.repeat(101);
    expect(longTitle.length).toBe(101);
    const result = createTask(input({ title: longTitle }), NOW);
    expect(result.ok).toBe(false);
    expect(result.task).toBeUndefined();
    expect(result.errors.title).toContain('100');
  });
  it('accepts exactly 100 characters (boundary)', () => {
    const result = createTask(input({ title: 'b'.repeat(100) }), NOW);
    expect(result.ok).toBe(true);
    expect(result.task?.title).toHaveLength(100);
  });
});

describe('T4: past due date', () => {
  it('rejects a date before today', () => {
    const result = createTask(input({ dueDate: PAST }), NOW);
    expect(result.ok).toBe(false);
    expect(result.task).toBeUndefined();
    expect(result.errors.dueDate).toContain('strictly in the future');
  });
});

describe('T5: due date today (not strictly future)', () => {
  it('rejects today as due date', () => {
    const result = createTask(input({ dueDate: TODAY }), NOW);
    expect(result.ok).toBe(false);
    expect(result.task).toBeUndefined();
    expect(result.errors.dueDate).toContain('strictly in the future');
  });
  it('rejects malformed date strings', () => {
    const bad = validateTaskInput(input({ dueDate: '2026-13-45' }), NOW);
    expect(bad.dueDate).toBeDefined();
    const notADate = validateTaskInput(input({ dueDate: 'next friday' }), NOW);
    expect(notADate.dueDate).toBeDefined();
  });
});

describe('T6: valid title and date with High priority', () => {
  it('adds task with correct High priority', () => {
    const result = createTask(input({ priority: 'High' }), NOW);
    expect(result.ok).toBe(true);
    expect(result.task?.priority).toBe('High');
  });
});

describe('T7: invalid priority value', () => {
  it.each(['Urgent', 'low', 'MEDIUM', 'high', 'Medium ', ''])(
    'rejects priority %s',
    (badPriority) => {
      const result = createTask(input({ priority: badPriority }), NOW);
      expect(result.ok).toBe(false);
      expect(result.task).toBeUndefined();
      expect(result.errors.priority).toContain('Low, Medium or High');
    },
  );
});

describe('T8: two valid tasks created sequentially', () => {
  it('adds both tasks; the first task remains unchanged', () => {
    const first = createTask(input({ title: 'First assignment' }), NOW);
    const second = createTask(input({ title: 'Second assignment', priority: 'Medium' }), NOW);
    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    const firstTask = first.task!;
    const secondTask = second.task!;
    expect(firstTask.title).toBe('First assignment');
    expect(firstTask.priority).toBe('Low');
    expect(firstTask.dueDate).toBe(FUTURE);
    expect(secondTask.title).toBe('Second assignment');
    expect(secondTask.priority).toBe('Medium');
    expect(firstTask.id).not.toBe(secondTask.id);
  });
  it('keeps earlier tasks intact when appended to an existing list', () => {
    const existing = makeTasks(2);
    const result = createTask(input({ title: 'Third assignment' }), NOW);
    const all = [...existing, result.task!];
    expect(all).toHaveLength(3);
    expect(all[0].title).toBe('Task 1');
    expect(all.map((t) => t.title)).toEqual(['Task 1', 'Task 2', 'Third assignment']);
  });
  it('does not add to the list when validation fails (AC6)', () => {
    const existing = makeTasks(2);
    const rejected = createTask(input({ title: '   ' }), NOW);
    const all = rejected.ok ? [...existing, rejected.task!] : existing;
    expect(all).toHaveLength(2);
    expect(all[0].title).toBe('Task 1');
    expect(all[1].title).toBe('Task 2');
  });
});
