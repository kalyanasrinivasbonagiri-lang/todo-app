// ============================================================
// TasksPage - Main tasks page with Kanban / List view toggle
// ============================================================

import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { Task } from '../types/task';
import { useTaskContext } from '../context/TaskContext';
import { FilterBar } from '../components/tasks/FilterBar';
import { KanbanBoard } from '../components/tasks/KanbanBoard';
import { TaskListView } from '../components/tasks/TaskListView';
import { TaskFormModal } from '../components/tasks/TaskFormModal';
import { EmptyState } from '../components/ui/EmptyState';

interface Props {
  onAddTask: () => void;
  isModalOpen: boolean;
  editingTask: Task | null;
  onCloseModal: () => void;
}

export function TasksPage({ onAddTask }: Props) {
  const { viewMode, tasks, filteredAndSortedTasks, filters } = useTaskContext();
  const [editTask, setEditTask] = useState<Task | null>(null);

  const handleEdit = (task: Task) => setEditTask(task);
  const handleCloseEdit = () => setEditTask(null);

  const hasActiveSearch = filters.search || filters.category !== 'All' || filters.priority !== 'All' || filters.status !== 'All';
  const showEmpty = tasks.length === 0;
  const showNoResults = !showEmpty && filteredAndSortedTasks.length === 0 && hasActiveSearch;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">My Tasks</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {tasks.length} total · {tasks.filter(t => t.status !== 'completed').length} pending
          </p>
        </div>
        <button
          onClick={onAddTask}
          className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-semibold transition-all hover:scale-105 shadow-lg shadow-violet-500/25 focus:outline-none focus:ring-2 focus:ring-violet-500"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">New Task</span>
        </button>
      </div>

      {/* Filter bar */}
      {tasks.length > 0 && <FilterBar />}

      {/* Content */}
      {showEmpty ? (
        <EmptyState type="no-tasks" onAdd={onAddTask} />
      ) : showNoResults ? (
        <EmptyState type="no-results" />
      ) : viewMode === 'kanban' ? (
        <KanbanBoard onEdit={handleEdit} />
      ) : (
        <TaskListView onEdit={handleEdit} onAdd={onAddTask} />
      )}

      {/* Edit modal */}
      {editTask && (
        <TaskFormModal task={editTask} onClose={handleCloseEdit} />
      )}
    </div>
  );
}
