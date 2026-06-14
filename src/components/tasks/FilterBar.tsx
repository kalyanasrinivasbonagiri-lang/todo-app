// ============================================================
// FilterBar - Filter and sort controls for the task list
// ============================================================


import { SlidersHorizontal, X, ArrowUpDown } from 'lucide-react';
import { useTaskContext } from '../../context/TaskContext';
import type { Category, Priority, TaskStatus, SortField } from '../../types/task';

const CATEGORIES: (Category | 'All')[] = ['All', 'Study', 'Internship', 'Personal', 'Placement', 'Custom'];
const PRIORITIES: (Priority | 'All')[] = ['All', 'High', 'Medium', 'Low'];
const STATUSES: { value: TaskStatus | 'All'; label: string }[] = [
  { value: 'All', label: 'All Status' },
  { value: 'tomorrow', label: 'Tomorrow' },
  { value: 'today', label: 'Today' },
  { value: 'completed', label: 'Completed' },
];
const SORT_OPTIONS: { value: SortField; label: string }[] = [
  { value: 'createdAt', label: 'Date Created' },
  { value: 'dueDate', label: 'Due Date' },
  { value: 'priority', label: 'Priority' },
  { value: 'title', label: 'Title' },
];

export function FilterBar() {
  const { filters, setFilters, clearFilters, sortConfig, setSort, filteredAndSortedTasks, tasks } = useTaskContext();

  const hasActiveFilters =
    filters.category !== 'All' ||
    filters.priority !== 'All' ||
    filters.status !== 'All';

  const toggleSortDirection = () => {
    setSort({ ...sortConfig, direction: sortConfig.direction === 'asc' ? 'desc' : 'asc' });
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-slate-500" />
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Filters & Sort</span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            ({filteredAndSortedTasks.length} of {tasks.length})
          </span>
        </div>
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="flex items-center gap-1 text-xs text-violet-600 dark:text-violet-400 hover:text-violet-700 font-medium transition-colors"
          >
            <X className="w-3 h-3" /> Clear filters
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {/* Category filter */}
        <div className="flex flex-wrap gap-1">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setFilters({ category: cat })}
              className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-all ${
                filters.category === cat
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Divider */}
        <div className="w-px bg-slate-200 dark:bg-slate-700 self-stretch" />

        {/* Priority filter */}
        <div className="flex flex-wrap gap-1">
          {PRIORITIES.map(p => (
            <button
              key={p}
              onClick={() => setFilters({ priority: p })}
              className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-all ${
                filters.priority === p
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {p === 'High' ? '🔴 ' : p === 'Medium' ? '🟡 ' : p === 'Low' ? '🟢 ' : ''}{p}
            </button>
          ))}
        </div>

        {/* Divider */}
        <div className="w-px bg-slate-200 dark:bg-slate-700 self-stretch" />

        {/* Status filter */}
        <select
          value={filters.status}
          onChange={e => setFilters({ status: e.target.value as TaskStatus | 'All' })}
          className="px-2.5 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 outline-none focus:border-violet-400"
          aria-label="Filter by status"
        >
          {STATUSES.map(s => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>

        {/* Sort */}
        <div className="flex items-center gap-1 ml-auto">
          <select
            value={sortConfig.field}
            onChange={e => setSort({ ...sortConfig, field: e.target.value as SortField })}
            className="px-2.5 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 outline-none focus:border-violet-400"
            aria-label="Sort by"
          >
            {SORT_OPTIONS.map(s => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          <button
            onClick={toggleSortDirection}
            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            title={`Sort ${sortConfig.direction === 'asc' ? 'ascending' : 'descending'}`}
            aria-label={`Sort ${sortConfig.direction === 'asc' ? 'ascending' : 'descending'}`}
          >
            <ArrowUpDown className={`w-3.5 h-3.5 transition-transform ${sortConfig.direction === 'desc' ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );
}
