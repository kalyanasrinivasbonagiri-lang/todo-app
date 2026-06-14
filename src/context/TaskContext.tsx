// ============================================================
// TaskContext - Global state management for all task operations
// ============================================================

import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import type {
  Task,
  TaskFilters,
  SortConfig,
  Toast,
  ViewMode,
  AppView,
  TaskStatus,
} from '../types/task';
import { generateId, PRIORITY_WEIGHT } from '../utils/helpers';

const STORAGE_KEY = 'taskflow-tasks-v2';

// ─── State Shape ────────────────────────────────────────────
interface TaskState {
  tasks: Task[];
  filters: TaskFilters;
  sortConfig: SortConfig;
  toasts: Toast[];
  viewMode: ViewMode;
  appView: AppView;
  isLoading: boolean;
}

const defaultFilters: TaskFilters = {
  search: '',
  category: 'All',
  priority: 'All',
  status: 'All',
};

const initialState: TaskState = {
  tasks: [],
  filters: defaultFilters,
  sortConfig: { field: 'createdAt', direction: 'desc' },
  toasts: [],
  viewMode: 'kanban',
  appView: 'dashboard',
  isLoading: true,
};

// ─── Action Types ────────────────────────────────────────────
type Action =
  | { type: 'LOAD_TASKS'; payload: Task[] }
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'UPDATE_TASK'; payload: Task }
  | { type: 'DELETE_TASK'; payload: string }
  | { type: 'SET_STATUS'; payload: { id: string; status: TaskStatus } }
  | { type: 'REORDER_TASKS'; payload: Task[] }
  | { type: 'SET_FILTERS'; payload: Partial<TaskFilters> }
  | { type: 'SET_SORT'; payload: SortConfig }
  | { type: 'ADD_TOAST'; payload: Toast }
  | { type: 'REMOVE_TOAST'; payload: string }
  | { type: 'SET_VIEW_MODE'; payload: ViewMode }
  | { type: 'SET_APP_VIEW'; payload: AppView }
  | { type: 'CLEAR_FILTERS' };

// ─── Reducer ─────────────────────────────────────────────────
function taskReducer(state: TaskState, action: Action): TaskState {
  switch (action.type) {
    case 'LOAD_TASKS':
      return { ...state, tasks: action.payload, isLoading: false };

    case 'ADD_TASK':
      return { ...state, tasks: [action.payload, ...state.tasks] };

    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(t => (t.id === action.payload.id ? action.payload : t)),
      };

    case 'DELETE_TASK':
      return { ...state, tasks: state.tasks.filter(t => t.id !== action.payload) };

    case 'SET_STATUS': {
      const now = new Date().toISOString();
      return {
        ...state,
        tasks: state.tasks.map(t =>
          t.id === action.payload.id
            ? {
                ...t,
                status: action.payload.status,
                completedAt:
                  action.payload.status === 'completed'
                    ? now
                    : action.payload.status === 'tomorrow' || action.payload.status === 'today'
                    ? undefined
                    : t.completedAt,
              }
            : t
        ),
      };
    }

    case 'REORDER_TASKS':
      return { ...state, tasks: action.payload };

    case 'SET_FILTERS':
      return { ...state, filters: { ...state.filters, ...action.payload } };

    case 'CLEAR_FILTERS':
      return { ...state, filters: defaultFilters };

    case 'SET_SORT':
      return { ...state, sortConfig: action.payload };

    case 'ADD_TOAST':
      return { ...state, toasts: [...state.toasts, action.payload] };

    case 'REMOVE_TOAST':
      return { ...state, toasts: state.toasts.filter(t => t.id !== action.payload) };

    case 'SET_VIEW_MODE':
      return { ...state, viewMode: action.payload };

    case 'SET_APP_VIEW':
      return { ...state, appView: action.payload };

    default:
      return state;
  }
}

// ─── Context ─────────────────────────────────────────────────
interface TaskContextType extends TaskState {
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'order'>) => void;
  updateTask: (task: Task) => void;
  deleteTask: (id: string) => void;
  setTaskStatus: (id: string, status: TaskStatus) => void;
  reorderTasks: (tasks: Task[]) => void;
  setFilters: (filters: Partial<TaskFilters>) => void;
  clearFilters: () => void;
  setSort: (config: SortConfig) => void;
  filteredAndSortedTasks: Task[];
  setViewMode: (mode: ViewMode) => void;
  setAppView: (view: AppView) => void;
  showToast: (type: Toast['type'], message: string) => void;
  dismissToast: (id: string) => void;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

// ─── Provider ────────────────────────────────────────────────
export function TaskProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(taskReducer, initialState);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          const parsed: Task[] = JSON.parse(stored);
          dispatch({ type: 'LOAD_TASKS', payload: parsed });
        } catch {
          dispatch({ type: 'LOAD_TASKS', payload: [] });
        }
      } else {
        dispatch({ type: 'LOAD_TASKS', payload: [] });
      }
    } catch {
      dispatch({ type: 'LOAD_TASKS', payload: [] });
    }
  }, []);

  useEffect(() => {
    if (!state.isLoading) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
      } catch (err) {
        console.error('Failed to save to localStorage (Quota exceeded or disabled):', err);
      }
    }
  }, [state.tasks, state.isLoading]);

  const showToast = useCallback((type: Toast['type'], message: string) => {
    const id = generateId();
    dispatch({ type: 'ADD_TOAST', payload: { id, type, message } });
    setTimeout(() => dispatch({ type: 'REMOVE_TOAST', payload: id }), 3500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_TOAST', payload: id });
  }, []);

  const addTask = useCallback(
    (taskData: Omit<Task, 'id' | 'createdAt' | 'order'>) => {
      const task: Task = {
        ...taskData,
        id: generateId(),
        createdAt: new Date().toISOString(),
        order: state.tasks.length,
      };
      dispatch({ type: 'ADD_TASK', payload: task });
      showToast('success', `"${task.title}" added successfully!`);
    },
    [state.tasks.length, showToast]
  );

  const updateTask = useCallback(
    (task: Task) => {
      dispatch({ type: 'UPDATE_TASK', payload: task });
      showToast('success', `"${task.title}" updated!`);
    },
    [showToast]
  );

  const deleteTask = useCallback(
    (id: string) => {
      const task = state.tasks.find(t => t.id === id);
      dispatch({ type: 'DELETE_TASK', payload: id });
      showToast('error', `"${task?.title}" deleted.`);
    },
    [state.tasks, showToast]
  );

  const setTaskStatus = useCallback(
    (id: string, status: TaskStatus) => {
      dispatch({ type: 'SET_STATUS', payload: { id, status } });
      if (status === 'completed') {
        const task = state.tasks.find(t => t.id === id);
        showToast('success', `"${task?.title}" completed! 🎉`);
      }
    },
    [state.tasks, showToast]
  );

  const reorderTasks = useCallback((tasks: Task[]) => {
    dispatch({ type: 'REORDER_TASKS', payload: tasks });
  }, []);

  const setFilters = useCallback((filters: Partial<TaskFilters>) => {
    dispatch({ type: 'SET_FILTERS', payload: filters });
  }, []);

  const clearFilters = useCallback(() => {
    dispatch({ type: 'CLEAR_FILTERS' });
  }, []);

  const setSort = useCallback((config: SortConfig) => {
    dispatch({ type: 'SET_SORT', payload: config });
  }, []);

  const setViewMode = useCallback((mode: ViewMode) => {
    dispatch({ type: 'SET_VIEW_MODE', payload: mode });
  }, []);

  const setAppView = useCallback((view: AppView) => {
    dispatch({ type: 'SET_APP_VIEW', payload: view });
  }, []);

  const filteredAndSortedTasks = React.useMemo(() => {
    const { search, category, priority, status } = state.filters;
    const { field, direction } = state.sortConfig;

    let result = state.tasks.filter(task => {
      if (search) {
        const q = search.toLowerCase();
        if (
          !task.title.toLowerCase().includes(q) &&
          !task.description.toLowerCase().includes(q) &&
          !task.category.toLowerCase().includes(q)
        )
          return false;
      }
      if (category !== 'All' && task.category !== category) return false;
      if (priority !== 'All' && task.priority !== priority) return false;
      if (status !== 'All' && task.status !== status) return false;
      return true;
    });

    result = [...result].sort((a, b) => {
      let cmp = 0;
      if (field === 'dueDate') {
        cmp = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      } else if (field === 'priority') {
        cmp = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      } else if (field === 'createdAt') {
        cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      } else if (field === 'title') {
        cmp = a.title.localeCompare(b.title);
      }
      return direction === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [state.tasks, state.filters, state.sortConfig]);

  return (
    <TaskContext.Provider
      value={{
        ...state,
        addTask,
        updateTask,
        deleteTask,
        setTaskStatus,
        reorderTasks,
        setFilters,
        clearFilters,
        setSort,
        filteredAndSortedTasks,
        setViewMode,
        setAppView,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

export function useTaskContext(): TaskContextType {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTaskContext must be used within a TaskProvider');
  return ctx;
}
