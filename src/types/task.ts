// ============================================================
// TaskFlow AI - Core TypeScript Type Definitions
// ============================================================

/** Priority levels for tasks */
export type Priority = 'High' | 'Medium' | 'Low';

/** Task status for Kanban board columns */
export type TaskStatus = 'tomorrow' | 'today' | 'completed';

/** Available task categories */
export type Category = 'Study' | 'Internship' | 'Personal' | 'Placement' | 'Custom';

/** Sort field options */
export type SortField = 'dueDate' | 'priority' | 'createdAt' | 'title';

/** Sort direction */
export type SortDirection = 'asc' | 'desc';

/** Core Task data model */
export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string; // ISO date string YYYY-MM-DD
  priority: Priority;
  category: Category;
  status: TaskStatus;
  createdAt: string; // ISO datetime string
  completedAt?: string; // ISO datetime string, set when status becomes 'completed'
  order: number; // for drag-and-drop ordering within column
}

/** Filter state for the task list */
export interface TaskFilters {
  search: string;
  category: Category | 'All';
  priority: Priority | 'All';
  status: TaskStatus | 'All';
}

/** Sort configuration */
export interface SortConfig {
  field: SortField;
  direction: SortDirection;
}

/** Statistics computed from tasks */
export interface TaskStats {
  total: number;
  completed: number;
  pending: number;
  overdue: number;
  completionRate: number;
  byCategory: Record<Category, number>;
  byPriority: Record<Priority, number>;
  weeklyCompleted: WeeklyData[];
}

/** Weekly completion data for chart */
export interface WeeklyData {
  week: string; // e.g. "Jun 2"
  completed: number;
  created: number;
}

/** Toast notification */
export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
}

/** View mode for tasks page */
export type ViewMode = 'kanban' | 'list';

/** App view/page */
export type AppView = 'dashboard' | 'tasks';
