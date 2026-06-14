// ============================================================
// TaskListView - Traditional table/list view for tasks
// ============================================================

import React from 'react';
import { Pencil, Trash2, CheckCircle2, Circle, Loader2 } from 'lucide-react';
import type { Task } from '../../types/task';
import { PriorityBadge, CategoryBadge } from '../ui/Badge';
import { useTaskContext } from '../../context/TaskContext';
import { getDueDateLabel, isOverdue } from '../../utils/helpers';
import { EmptyState } from '../ui/EmptyState';

interface Props {
  onEdit: (task: Task) => void;
  onAdd: () => void;
}

const STATUS_ICONS: Record<string, React.ReactNode> = {
  'tomorrow': <Circle className="w-4 h-4 text-slate-400" />,
  'today': <Loader2 className="w-4 h-4 text-violet-500" />,
  'completed': <CheckCircle2 className="w-4 h-4 text-emerald-500" />,
};

export function TaskListView({ onEdit, onAdd }: Props) {
  const { filteredAndSortedTasks, deleteTask, setTaskStatus } = useTaskContext();

  if (filteredAndSortedTasks.length === 0) {
    return <EmptyState type={filteredAndSortedTasks.length === 0 ? 'no-tasks' : 'no-results'} onAdd={onAdd} />;
  }

  return (
    <div className="space-y-2">
      {/* Header row (hidden on mobile) */}
      <div className="hidden md:grid grid-cols-[auto_1fr_auto_auto_auto_auto] gap-4 px-4 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
        <div className="w-5" />
        <div>Task</div>
        <div className="w-28 text-center">Priority</div>
        <div className="w-24 text-center">Category</div>
        <div className="w-28 text-center">Due Date</div>
        <div className="w-16 text-center">Actions</div>
      </div>

      {filteredAndSortedTasks.map(task => {
        const overdue = isOverdue(task);
        const isCompleted = task.status === 'completed';

        return (
          <div
            key={task.id}
            className={`
              group bg-white dark:bg-slate-800 rounded-xl border transition-all duration-200 hover:shadow-md
              ${isCompleted
                ? 'border-slate-100 dark:border-slate-700/50 opacity-70'
                : 'border-slate-200 dark:border-slate-700 hover:border-violet-300 dark:hover:border-violet-600'
              }
            `}
          >
            {/* Mobile layout */}
            <div className="md:hidden p-4">
              <div className="flex items-start gap-3">
                <button
                  onClick={() => setTaskStatus(task.id, isCompleted ? 'tomorrow' : 'completed')}
                  className={`mt-0.5 flex-shrink-0 transition-all hover:scale-110 ${isCompleted ? 'text-emerald-500' : 'text-slate-300 hover:text-emerald-400'}`}
                  aria-label={isCompleted ? 'Mark incomplete' : 'Mark complete'}
                >
                  {STATUS_ICONS[task.status]}
                </button>
                <div className="flex-1">
                  <p className={`font-semibold text-sm text-slate-800 dark:text-slate-200 ${isCompleted ? 'line-through text-slate-500 dark:text-slate-500' : ''}`}>
                    {task.title}
                  </p>
                  {task.description && (
                    <p className="text-xs text-slate-500 mt-0.5">{task.description}</p>
                  )}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    <PriorityBadge priority={task.priority} />
                    <CategoryBadge category={task.category} />
                    <span className={`text-xs ${overdue ? 'text-red-500' : 'text-slate-500'}`}>
                      📅 {getDueDateLabel(task.dueDate)}
                    </span>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => onEdit(task)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 transition-colors" aria-label="Edit task">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => deleteTask(task.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-500 transition-colors" aria-label="Delete task">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Desktop layout */}
            <div className="hidden md:grid grid-cols-[auto_1fr_auto_auto_auto_auto] gap-4 items-center px-4 py-3.5">
              {/* Status toggle */}
              <button
                onClick={(e) => { e.stopPropagation(); setTaskStatus(task.id, isCompleted ? 'tomorrow' : 'completed'); }}
                className={`transition-all hover:scale-110 ${isCompleted ? 'text-emerald-500' : 'text-slate-300 hover:text-emerald-400'}`}
                aria-label={isCompleted ? 'Mark as incomplete' : 'Mark as complete'}
              >
                {STATUS_ICONS[task.status]}
              </button>

              {/* Title + desc */}
              <div className="min-w-0">
                <p className={`font-medium text-sm text-slate-800 dark:text-slate-200 truncate ${isCompleted ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
                  {task.title}
                </p>
                {task.description && (
                  <p className="text-xs text-slate-400 dark:text-slate-500 truncate mt-0.5">{task.description}</p>
                )}
              </div>

              {/* Priority */}
              <div className="w-28 flex justify-center">
                <PriorityBadge priority={task.priority} />
              </div>

              {/* Category */}
              <div className="w-24 flex justify-center">
                <CategoryBadge category={task.category} />
              </div>

              {/* Due date */}
              <div className={`w-28 text-center text-xs font-medium ${
                overdue ? 'text-red-500 dark:text-red-400' :
                isCompleted ? 'text-emerald-500' :
                'text-slate-500 dark:text-slate-400'
              }`}>
                {getDueDateLabel(task.dueDate)}
              </div>

              {/* Actions */}
              <div className="w-16 flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => onEdit(task)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-violet-600 transition-all"
                  aria-label="Edit task"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => deleteTask(task.id)}
                  className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-500 transition-all"
                  aria-label="Delete task"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
