// ============================================================
// Helper utilities for TaskFlow AI
// ============================================================

import type { Task, Priority, TaskStats, Category, WeeklyData } from '../types/task';

/** Priority sort weight - higher number = higher priority */
export const PRIORITY_WEIGHT: Record<Priority, number> = {
  High: 3,
  Medium: 2,
  Low: 1,
};

/** Category color mapping for consistent styling */
export const CATEGORY_COLORS: Record<string, string> = {
  Study: '#6366f1',
  Internship: '#f59e0b',
  Personal: '#10b981',
  Placement: '#ef4444',
  Custom: '#8b5cf6',
  All: '#6b7280',
};

export const PRIORITY_COLORS: Record<Priority, string> = {
  High: '#ef4444',
  Medium: '#f59e0b',
  Low: '#10b981',
};

/** Generate a unique ID */
export function generateId(): string {
  return `task_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/** Format a date string for display */
export function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/** Get days until due date (negative means overdue) */
export function getDaysUntilDue(dueDateStr: string): number {
  if (!dueDateStr) return Infinity;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDateStr + 'T00:00:00');
  const diff = due.getTime() - today.getTime();
  return Math.round(diff / (1000 * 60 * 60 * 24));
}

/** Returns a human-readable due date label */
export function getDueDateLabel(dueDateStr: string): string {
  const days = getDaysUntilDue(dueDateStr);
  if (days < 0) return `${Math.abs(days)}d overdue`;
  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  if (days <= 7) return `Due in ${days}d`;
  return formatDate(dueDateStr);
}

/** Check if a task is overdue */
export function isOverdue(task: Task): boolean {
  if (task.status === 'completed') return false;
  return getDaysUntilDue(task.dueDate) < 0;
}

/** Compute aggregate stats from tasks array */
export function computeStats(tasks: Task[]): TaskStats {
  const total = tasks.length;
  const completed = tasks.filter(t => t.status === 'completed').length;
  const pending = tasks.filter(t => t.status !== 'completed').length;
  const overdue = tasks.filter(t => isOverdue(t)).length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  const byCategory: Record<Category, number> = {
    Study: 0, Internship: 0, Personal: 0, Placement: 0, Custom: 0,
  };
  const byPriority: Record<Priority, number> = {
    High: 0, Medium: 0, Low: 0,
  };

  tasks.forEach(t => {
    byCategory[t.category]++;
    byPriority[t.priority]++;
  });

  const weeklyCompleted = computeWeeklyData(tasks, 8);

  return { total, completed, pending, overdue, completionRate, byCategory, byPriority, weeklyCompleted };
}

/** Compute weekly completion counts for the last N weeks */
function computeWeeklyData(tasks: Task[], weeks: number): WeeklyData[] {
  const result: WeeklyData[] = [];
  const now = new Date();

  for (let i = weeks - 1; i >= 0; i--) {
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - i * 7 - now.getDay());
    weekStart.setHours(0, 0, 0, 0);

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    const completedCount = tasks.filter(t => {
      if (!t.completedAt) return false;
      const d = new Date(t.completedAt);
      return d >= weekStart && d <= weekEnd;
    }).length;

    const createdCount = tasks.filter(t => {
      const d = new Date(t.createdAt);
      return d >= weekStart && d <= weekEnd;
    }).length;

    result.push({
      week: weekStart.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
      completed: completedCount,
      created: createdCount,
    });
  }

  return result;
}

/** Truncate a string to maxLen characters */
export function truncate(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen) + '…';
}
