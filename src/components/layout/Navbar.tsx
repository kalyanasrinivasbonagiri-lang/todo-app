// ============================================================
// Navbar - Top navigation
// ============================================================

import { useState } from 'react';
import {
  LayoutDashboard,
  Columns3,
  List,
  Sun,
  Moon,
  Search,
  X,
  Zap,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useTaskContext } from '../../context/TaskContext';

export function Navbar({ onAddTask }: { onAddTask: () => void }) {
  const { isDark, toggleTheme } = useTheme();
  const { filters, setFilters, appView, setAppView, viewMode, setViewMode, tasks } = useTaskContext();
  const [searchFocused, setSearchFocused] = useState(false);

  const pendingCount = tasks.filter(t => t.status !== 'completed').length;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/60 dark:border-slate-700/60 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6">
        <div className="flex items-center gap-3 h-16">
          {/* Logo */}
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/25">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg bg-gradient-to-r from-violet-600 to-indigo-500 bg-clip-text text-transparent hidden sm:block">
              TaskFlow AI
            </span>
            {pendingCount > 0 && (
              <span className="hidden sm:flex items-center justify-center w-5 h-5 rounded-full bg-violet-600 text-white text-[10px] font-bold">
                {pendingCount > 99 ? '99+' : pendingCount}
              </span>
            )}
          </div>

          {/* Search bar */}
          <div className={`flex-1 max-w-md mx-4 relative transition-all duration-200 ${searchFocused ? 'max-w-lg' : ''}`}>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={filters.search}
              onChange={e => setFilters({ search: e.target.value })}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              className="w-full pl-9 pr-8 py-2 text-sm rounded-xl bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-violet-400 dark:focus:border-violet-500 focus:bg-white dark:focus:bg-slate-700 text-slate-700 dark:text-slate-300 placeholder-slate-400 transition-all duration-200 outline-none"
              aria-label="Search tasks"
            />
            {filters.search && (
              <button
                onClick={() => setFilters({ search: '' })}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* View navigation */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
            <button
              onClick={() => setAppView('dashboard')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                appView === 'dashboard'
                  ? 'bg-white dark:bg-slate-700 text-violet-600 dark:text-violet-400 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
              aria-current={appView === 'dashboard' ? 'page' : undefined}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </button>
            <button
              onClick={() => setAppView('tasks')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                appView === 'tasks'
                  ? 'bg-white dark:bg-slate-700 text-violet-600 dark:text-violet-400 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
              aria-current={appView === 'tasks' ? 'page' : undefined}
            >
              <List className="w-4 h-4" />
              <span>Tasks</span>
            </button>
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-2 ml-auto flex-shrink-0">
            {appView === 'tasks' && (
              <div className="hidden sm:flex items-center gap-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5">
                <button
                  onClick={() => setViewMode('kanban')}
                  title="Kanban view"
                  className={`p-1.5 rounded-md transition-all ${
                    viewMode === 'kanban'
                      ? 'bg-white dark:bg-slate-700 text-violet-600 shadow-sm'
                      : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                  }`}
                >
                  <Columns3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  title="List view"
                  className={`p-1.5 rounded-md transition-all ${
                    viewMode === 'list'
                      ? 'bg-white dark:bg-slate-700 text-violet-600 shadow-sm'
                      : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            )}

            <button
              onClick={onAddTask}
              className="px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-semibold transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 flex items-center gap-1.5 shadow-lg shadow-violet-500/25"
              aria-label="Add new task"
            >
              <span className="text-lg leading-none">+</span>
              <span className="hidden sm:inline">New Task</span>
            </button>

            <button
              onClick={toggleTheme}
              className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-400 transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-violet-500"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile tabs */}
        <div className="flex md:hidden pb-2 gap-1">
          <button
            onClick={() => setAppView('dashboard')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              appView === 'dashboard'
                ? 'bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" /> Dashboard
          </button>
          <button
            onClick={() => setAppView('tasks')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              appView === 'tasks'
                ? 'bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <List className="w-3.5 h-3.5" /> Tasks
          </button>
        </div>
      </div>
    </header>
  );
}
