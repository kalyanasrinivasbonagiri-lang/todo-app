// ============================================================
// EmptyState Component - Illustrated empty state prompts
// ============================================================

import { ClipboardList, SearchX, CheckCircle2 } from 'lucide-react';

interface EmptyStateProps {
  type: 'no-tasks' | 'no-results' | 'column-empty';
  onAdd?: () => void;
  label?: string;
}

export function EmptyState({ type, onAdd, label }: EmptyStateProps) {
  if (type === 'no-results') {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
          <SearchX className="w-8 h-8 text-slate-400" />
        </div>
        <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-1">
          No tasks found
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">
          Try adjusting your search or filter criteria to find what you're looking for.
        </p>
      </div>
    );
  }

  if (type === 'column-empty') {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center">
        <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center mb-2">
          <CheckCircle2 className="w-5 h-5 text-slate-300 dark:text-slate-600" />
        </div>
        <p className="text-xs text-slate-400 dark:text-slate-600">
          {label || 'No tasks here'}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="relative mb-6">
        <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-violet-100 to-indigo-100 dark:from-violet-900/30 dark:to-indigo-900/30 flex items-center justify-center">
          <ClipboardList className="w-12 h-12 text-violet-500 dark:text-violet-400" />
        </div>
        <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-amber-200 dark:bg-amber-800/50" />
        <div className="absolute -bottom-1 -left-3 w-4 h-4 rounded-full bg-teal-200 dark:bg-teal-800/50" />
      </div>
      <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-2">
        Start your productivity journey
      </h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-6">
        You haven't added any tasks yet. Create your first task to start managing your workflow with TaskFlow AI.
      </p>
      {onAdd && (
        <button
          onClick={onAdd}
          className="px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-semibold transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
        >
          + Create First Task
        </button>
      )}
    </div>
  );
}
