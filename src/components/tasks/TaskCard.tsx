// ============================================================
// TaskCard - Individual task card for Kanban and List views
// Supports drag-and-drop, edit, delete, and status change
// ============================================================

import React, { useState } from 'react';
import {
  Calendar,
  Pencil,
  Trash2,
  CheckCircle2,
  Circle,
  Clock,
  GripVertical,
  MoreVertical,
  ArrowRight,
} from 'lucide-react';
import type { Task, TaskStatus } from '../../types/task';
import { PriorityBadge, CategoryBadge } from '../ui/Badge';
import { useTaskContext } from '../../context/TaskContext';
import { getDueDateLabel, isOverdue, truncate } from '../../utils/helpers';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  isDragging?: boolean;
  dragHandleProps?: React.HTMLAttributes<HTMLDivElement>;
}

const STATUS_TRANSITIONS: Record<TaskStatus, { next: TaskStatus; label: string; icon: React.ReactNode }> = {
  'tomorrow': { next: 'today', label: 'Do Today', icon: <ArrowRight className="w-4 h-4" /> },
  'today': { next: 'completed', label: 'Complete', icon: <CheckCircle2 className="w-4 h-4" /> },
  'completed': { next: 'tomorrow', label: 'Mark for Tomorrow', icon: <Circle className="w-4 h-4" /> },
};

export function TaskCard({ task, onEdit, isDragging = false, dragHandleProps }: TaskCardProps) {
  const { deleteTask, setTaskStatus } = useTaskContext();
  const [showMenu, setShowMenu] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const overdue = isOverdue(task);
  const dueDateLabel = getDueDateLabel(task.dueDate);
  const isCompleted = task.status === 'completed';

  function handleAdvanceStatus() {
    const { next } = STATUS_TRANSITIONS[task.status];
    setTaskStatus(task.id, next);
  }

  function handleDelete() {
    if (confirmDelete) {
      deleteTask(task.id);
    } else {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 2500);
    }
  }

  return (
    <div
      className={`
        group relative bg-white dark:bg-slate-800 rounded-2xl border transition-all duration-200
        ${isDragging
          ? 'border-violet-400 shadow-xl shadow-violet-500/20 rotate-1 scale-105'
          : 'border-slate-200 dark:border-slate-700 hover:border-violet-300 dark:hover:border-violet-600 hover:shadow-md dark:hover:shadow-slate-900/40'
        }
        ${isCompleted ? 'opacity-75' : ''}
      `}
      tabIndex={0}
      role="article"
      aria-label={`Task: ${task.title}`}
    >
      {/* Priority left accent bar */}
      <div className={`absolute left-0 top-3 bottom-3 w-1 rounded-full ${
        task.priority === 'High' ? 'bg-red-400' :
        task.priority === 'Medium' ? 'bg-amber-400' :
        'bg-emerald-400'
      }`} />

      <div className="p-4 pl-5">
        {/* Header row */}
        <div className="flex items-start gap-2">
          {/* Drag handle */}
          <div
            {...dragHandleProps}
            className="flex-shrink-0 mt-0.5 text-slate-300 dark:text-slate-600 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity"
            aria-hidden="true"
          >
            <GripVertical className="w-4 h-4" />
          </div>

          {/* Completion toggle */}
          <button
            onClick={() => setTaskStatus(task.id, isCompleted ? 'tomorrow' : 'completed')}
            className={`flex-shrink-0 mt-0.5 transition-all hover:scale-110 ${
              isCompleted
                ? 'text-emerald-500 dark:text-emerald-400'
                : 'text-slate-300 dark:text-slate-600 hover:text-emerald-400'
            }`}
            aria-label={isCompleted ? 'Mark as incomplete' : 'Mark as complete'}
          >
            {isCompleted ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : (
              <Circle className="w-5 h-5" />
            )}
          </button>

          {/* Title & description */}
          <div className="flex-1 min-w-0">
            <h3
              className={`font-semibold text-sm leading-snug text-slate-800 dark:text-slate-200 break-words ${
                isCompleted ? 'line-through text-slate-500 dark:text-slate-500' : ''
              }`}
            >
              {task.title}
            </h3>
            {task.description && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                {truncate(task.description, 80)}
              </p>
            )}
          </div>

          {/* Actions menu */}
          <div className="relative flex-shrink-0">
            <button
              onClick={() => setShowMenu(m => !m)}
              className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors md:opacity-0 md:group-hover:opacity-100"
              aria-label="Task actions"
              aria-haspopup="true"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {showMenu && (
              <div
                className="absolute right-0 top-8 z-20 w-36 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg py-1 text-sm"
                role="menu"
              >
                <button
                  onClick={() => { onEdit(task); setShowMenu(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                  role="menuitem"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  onClick={() => { handleDelete(); setShowMenu(false); }}
                  className={`w-full flex items-center gap-2 px-3 py-2 transition-colors ${
                    confirmDelete
                      ? 'text-red-600 bg-red-50 dark:bg-red-900/20'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}
                  role="menuitem"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {confirmDelete ? 'Confirm delete' : 'Delete'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap items-center gap-1.5 mt-3 pl-9">
          <PriorityBadge priority={task.priority} />
          <CategoryBadge category={task.category} />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between mt-3 pl-9">
          <div className={`flex items-center gap-1 text-xs font-medium ${
            overdue
              ? 'text-red-500 dark:text-red-400'
              : task.status === 'completed'
              ? 'text-emerald-600 dark:text-emerald-400'
              : getDueDateLabel(task.dueDate) === 'Due today'
              ? 'text-amber-600 dark:text-amber-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}>
            {overdue ? <Clock className="w-3.5 h-3.5" /> : <Calendar className="w-3.5 h-3.5" />}
            <span>{dueDateLabel}</span>
          </div>

          {/* Quick advance status button */}
          {!isCompleted && (
            <button
              onClick={handleAdvanceStatus}
              className="flex items-center gap-1 text-xs font-medium text-violet-600 dark:text-violet-400 hover:text-violet-700 md:opacity-0 md:group-hover:opacity-100 transition-all"
              aria-label={`Move to ${STATUS_TRANSITIONS[task.status].label}`}
            >
              {STATUS_TRANSITIONS[task.status].label}
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Click outside to close menu */}
      {showMenu && (
        <div
          className="fixed inset-0 z-10"
          onClick={() => setShowMenu(false)}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
