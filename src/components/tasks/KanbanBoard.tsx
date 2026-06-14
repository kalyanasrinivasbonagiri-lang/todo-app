// ============================================================
// KanbanBoard - Drag-and-drop board with 3 columns
// Uses HTML5 Drag and Drop API for reliable cross-browser support
// ============================================================

import React, { useState, useRef } from 'react';
import { Circle, Loader2, CheckCircle2 } from 'lucide-react';
import type { Task, TaskStatus } from '../../types/task';
import { useTaskContext } from '../../context/TaskContext';
import { TaskCard } from './TaskCard';
import { EmptyState } from '../ui/EmptyState';

interface ColumnConfig {
  status: TaskStatus;
  label: string;
  icon: React.ReactNode;
  color: string;
  headerBg: string;
  count_color: string;
}

const COLUMNS: ColumnConfig[] = [
  {
    status: 'tomorrow',
    label: 'Tomorrow',
    icon: <Circle className="w-4 h-4" />,
    color: 'border-slate-300 dark:border-slate-600',
    headerBg: 'bg-slate-100 dark:bg-slate-800',
    count_color: 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400',
  },
  {
    status: 'today',
    label: 'Today',
    icon: <Loader2 className="w-4 h-4 text-violet-500" />,
    color: 'border-violet-300 dark:border-violet-700',
    headerBg: 'bg-violet-50 dark:bg-violet-900/20',
    count_color: 'bg-violet-100 dark:bg-violet-800/40 text-violet-700 dark:text-violet-300',
  },
  {
    status: 'completed',
    label: 'Completed',
    icon: <CheckCircle2 className="w-4 h-4" />,
    color: 'border-emerald-300 dark:border-emerald-700',
    headerBg: 'bg-emerald-50 dark:bg-emerald-900/20',
    count_color: 'bg-emerald-100 dark:bg-emerald-800/40 text-emerald-700 dark:text-emerald-300',
  },
];

interface Props {
  onEdit: (task: Task) => void;
}

export function KanbanBoard({ onEdit }: Props) {
  const { filteredAndSortedTasks, setTaskStatus, tasks } = useTaskContext();

  // Track the currently dragged task ID
  const dragTaskId = useRef<string | null>(null);
  // Track the column being dragged over
  const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(null);
  // Track drag over position within a column for insertion order
  const dragOverTaskId = useRef<string | null>(null);

  function handleDragStart(e: React.DragEvent, taskId: string) {
    dragTaskId.current = taskId;
    e.dataTransfer.effectAllowed = 'move';
    // Small delay so the ghost image renders before opacity change
    setTimeout(() => {
      const el = document.getElementById(`task-card-${taskId}`);
      if (el) el.style.opacity = '0.4';
    }, 0);
  }

  function handleDragEnd(taskId: string) {
    dragTaskId.current = null;
    dragOverTaskId.current = null;
    setDragOverColumn(null);
    const el = document.getElementById(`task-card-${taskId}`);
    if (el) el.style.opacity = '1';
  }

  function handleDragOver(e: React.DragEvent, columnStatus: TaskStatus, overTaskId?: string) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverColumn(columnStatus);
    if (overTaskId) dragOverTaskId.current = overTaskId;
  }

  function handleDrop(e: React.DragEvent, targetStatus: TaskStatus) {
    e.preventDefault();
    if (!dragTaskId.current) return;

    const sourceId = dragTaskId.current;
    const sourceTask = tasks.find(t => t.id === sourceId);
    if (!sourceTask) return;

    // Update status if dropped into a different column
    if (sourceTask.status !== targetStatus) {
      setTaskStatus(sourceId, targetStatus);
    }

    setDragOverColumn(null);
    dragTaskId.current = null;
  }

  // Group tasks by status (from filteredAndSortedTasks)
  const tasksByStatus = (status: TaskStatus) =>
    filteredAndSortedTasks.filter(t => t.status === status);

  return (
    <div className="flex md:grid md:grid-cols-3 gap-4 md:gap-6 overflow-x-auto snap-x snap-mandatory pb-4 -mx-4 px-4 md:mx-0 md:px-0">
      {COLUMNS.map(col => {
        const colTasks = tasksByStatus(col.status);
        const isDragTarget = dragOverColumn === col.status;

        return (
          <div
            key={col.status}
            className={`
              flex-shrink-0 w-[85vw] max-w-[320px] md:max-w-none md:w-auto snap-center flex flex-col rounded-2xl border-2 transition-all duration-200 min-h-[60vh] md:min-h-[400px] max-h-[75vh] md:max-h-none overflow-hidden
              ${col.color}
              ${isDragTarget ? 'ring-2 ring-violet-400 ring-offset-2 dark:ring-offset-slate-950 scale-[1.01]' : ''}
              bg-slate-50/50 dark:bg-slate-800/30
            `}
            onDragOver={e => handleDragOver(e, col.status)}
            onDrop={e => handleDrop(e, col.status)}
            onDragLeave={() => setDragOverColumn(null)}
          >
            {/* Column header */}
            <div className={`flex items-center gap-2.5 px-4 py-3 rounded-t-xl ${col.headerBg}`}>
              <span className="text-slate-600 dark:text-slate-300">{col.icon}</span>
              <span className="font-semibold text-sm text-slate-800 dark:text-slate-200">{col.label}</span>
              <span className={`ml-auto text-xs font-bold px-2 py-0.5 rounded-full ${col.count_color}`}>
                {colTasks.length}
              </span>
            </div>

            {/* Task cards */}
            <div className="flex-1 p-3 space-y-3 overflow-y-auto">
              {colTasks.length === 0 ? (
                <EmptyState type="column-empty" label={`Drop tasks here to mark as "${col.label}"`} />
              ) : (
                colTasks.map(task => (
                  <div
                    key={task.id}
                    id={`task-card-${task.id}`}
                    draggable
                    onDragStart={e => handleDragStart(e, task.id)}
                    onDragEnd={() => handleDragEnd(task.id)}
                    onDragOver={e => handleDragOver(e, col.status, task.id)}
                    className="transition-all duration-150"
                  >
                    <TaskCard
                      task={task}
                      onEdit={onEdit}
                      dragHandleProps={{
                        className: 'cursor-grab active:cursor-grabbing',
                      }}
                    />
                  </div>
                ))
              )}

              {/* Drop zone visual indicator */}
              {isDragTarget && dragTaskId.current && (
                <div className="h-1 rounded-full bg-violet-400 dark:bg-violet-500 animate-pulse mx-2" />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
