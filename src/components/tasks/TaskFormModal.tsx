// ============================================================
// TaskFormModal - Create and Edit task dialog
// Full accessibility: focus trap, Escape key, ARIA labels
// ============================================================

import React, { useState, useEffect, useRef } from 'react';
import { X, Calendar, Tag, Flag, FileText, AlignLeft } from 'lucide-react';
import type { Task, Priority, Category, TaskStatus } from '../../types/task';
import { useTaskContext } from '../../context/TaskContext';

const PRIORITIES: Priority[] = ['High', 'Medium', 'Low'];
const CATEGORIES: Category[] = ['Study', 'Internship', 'Personal', 'Placement', 'Custom'];
const STATUSES: { value: TaskStatus; label: string }[] = [
  { value: 'tomorrow', label: 'Tomorrow' },
  { value: 'today', label: 'Today' },
  { value: 'completed', label: 'Completed' },
];

interface Props {
  task?: Task | null;
  onClose: () => void;
}

const PRIORITY_BUTTON_STYLES: Record<Priority, string> = {
  High: 'bg-red-100 text-red-700 border-red-300 dark:bg-red-900/30 dark:text-red-400 dark:border-red-600',
  Medium: 'bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-600',
  Low: 'bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-600',
};

export function TaskFormModal({ task, onClose }: Props) {
  const { addTask, updateTask } = useTaskContext();
  const isEditing = Boolean(task);

  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    dueDate: task?.dueDate || '',
    priority: (task?.priority || 'Medium') as Priority,
    category: (task?.category || 'Personal') as Category,
    status: (task?.status || 'tomorrow') as TaskStatus,
  });
  const [errors, setErrors] = useState<Partial<typeof form>>({});

  const firstInputRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  // Focus first input on open
  useEffect(() => {
    firstInputRef.current?.focus();
  }, []);

  // Trap focus within modal and handle Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();

      // Focus trap
      if (e.key === 'Tab' && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll<HTMLElement>(
          'button, input, textarea, select, [tabindex]:not([tabindex="-1"])'
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  function validate(): boolean {
    const newErrors: Partial<typeof form> = {};
    if (!form.title.trim()) newErrors.title = 'Title is required';
    if (form.title.length > 120) newErrors.title = 'Title must be under 120 characters';
    if (!form.dueDate) newErrors.dueDate = 'Due date is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    if (isEditing && task) {
      updateTask({ ...task, ...form });
    } else {
      addTask(form);
    }
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal panel */}
      <div
        ref={modalRef}
        className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden animate-scale-in flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 md:px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex-shrink-0">
          <div>
            <h2 id="modal-title" className="text-lg font-bold text-slate-900 dark:text-white">
              {isEditing ? 'Edit Task' : 'Create New Task'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isEditing ? 'Update the task details below' : 'Fill in the details to create a new task'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-4 md:px-6 py-4 md:py-5 space-y-4 overflow-y-auto flex-1">
          {/* Title */}
          <div>
            <label htmlFor="task-title" className="flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              <FileText className="w-3.5 h-3.5" /> Title <span className="text-red-500">*</span>
            </label>
            <input
              ref={firstInputRef}
              id="task-title"
              type="text"
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder="e.g., Complete React assignment"
              className={`w-full px-3 py-2.5 text-sm rounded-xl border bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 placeholder-slate-400 outline-none transition-all ${
                errors.title
                  ? 'border-red-400 focus:border-red-500'
                  : 'border-slate-200 dark:border-slate-700 focus:border-violet-400 dark:focus:border-violet-500'
              }`}
            />
            {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title}</p>}
          </div>

          {/* Description */}
          <div>
            <label htmlFor="task-desc" className="flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              <AlignLeft className="w-3.5 h-3.5" /> Description
            </label>
            <textarea
              id="task-desc"
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Add any details, notes, or context..."
              rows={3}
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:border-violet-400 dark:focus:border-violet-500 outline-none transition-all resize-none"
            />
          </div>

          {/* Due Date */}
          <div>
            <label htmlFor="task-due" className="flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              <Calendar className="w-3.5 h-3.5" /> Due Date <span className="text-red-500">*</span>
            </label>
            <input
              id="task-due"
              type="date"
              value={form.dueDate}
              onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))}
              className={`w-full px-3 py-2.5 text-sm rounded-xl border bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 outline-none transition-all ${
                errors.dueDate
                  ? 'border-red-400'
                  : 'border-slate-200 dark:border-slate-700 focus:border-violet-400 dark:focus:border-violet-500'
              }`}
            />
            {errors.dueDate && <p className="mt-1 text-xs text-red-500">{errors.dueDate}</p>}
          </div>

          {/* Priority */}
          <div>
            <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              <Flag className="w-3.5 h-3.5" /> Priority
            </label>
            <div className="flex gap-2" role="group" aria-label="Task priority">
              {PRIORITIES.map(p => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, priority: p }))}
                  className={`flex-1 py-2 text-xs font-semibold rounded-xl border-2 transition-all ${
                    form.priority === p
                      ? PRIORITY_BUTTON_STYLES[p]
                      : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300'
                  }`}
                  aria-pressed={form.priority === p}
                >
                  {p === 'High' ? '🔴' : p === 'Medium' ? '🟡' : '🟢'} {p}
                </button>
              ))}
            </div>
          </div>

          {/* Category */}
          <div>
            <label htmlFor="task-category" className="flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              <Tag className="w-3.5 h-3.5" /> Category
            </label>
            <select
              id="task-category"
              value={form.category}
              onChange={e => setForm(f => ({ ...f, category: e.target.value as Category }))}
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 outline-none focus:border-violet-400 dark:focus:border-violet-500 transition-all"
            >
              {CATEGORIES.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Status (edit mode only) */}
          {isEditing && (
            <div>
              <label htmlFor="task-status" className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">
                Status
              </label>
              <select
                id="task-status"
                value={form.status}
                onChange={e => setForm(f => ({ ...f, status: e.target.value as TaskStatus }))}
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 outline-none focus:border-violet-400 dark:focus:border-violet-500 transition-all"
              >
                {STATUSES.map(s => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
          )}

          {/* Submit */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-all hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 shadow-lg shadow-violet-500/25"
            >
              {isEditing ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
