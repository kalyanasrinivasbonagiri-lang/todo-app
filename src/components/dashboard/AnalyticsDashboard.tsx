// ============================================================
// AnalyticsDashboard - Charts and statistics page
// Uses Chart.js via react-chartjs-2
// ============================================================

import { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  TrendingUp,
  Target,
  BarChart3,
  PieChart,
  Activity,
} from 'lucide-react';
import { useTaskContext } from '../../context/TaskContext';
import { useTheme } from '../../context/ThemeContext';
import { computeStats } from '../../utils/helpers';
import { StatsCard } from './StatsCard';
import { CATEGORY_COLORS } from '../../utils/helpers';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export function AnalyticsDashboard() {
  const { tasks } = useTaskContext();
  const { isDark } = useTheme();

  const stats = useMemo(() => computeStats(tasks), [tasks]);

  // Chart colors derived from theme
  const textColor = isDark ? '#94a3b8' : '#64748b';
  const gridColor = isDark ? 'rgba(148,163,184,0.08)' : 'rgba(0,0,0,0.05)';

  const commonOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        labels: { color: textColor, font: { size: 12 }, padding: 16 },
      },
      tooltip: {
        backgroundColor: isDark ? '#1e293b' : '#ffffff',
        titleColor: isDark ? '#f1f5f9' : '#0f172a',
        bodyColor: isDark ? '#94a3b8' : '#64748b',
        borderColor: isDark ? '#334155' : '#e2e8f0',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 10,
      },
    },
  };

  // ─── Weekly completion line chart ───────────────────────
  const lineData = {
    labels: stats.weeklyCompleted.map(w => w.week),
    datasets: [
      {
        label: 'Completed',
        data: stats.weeklyCompleted.map(w => w.completed),
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139,92,246,0.12)',
        pointBackgroundColor: '#8b5cf6',
        pointRadius: 4,
        pointHoverRadius: 6,
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Created',
        data: stats.weeklyCompleted.map(w => w.created),
        borderColor: '#06b6d4',
        backgroundColor: 'rgba(6,182,212,0.07)',
        pointBackgroundColor: '#06b6d4',
        pointRadius: 4,
        pointHoverRadius: 6,
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const lineOptions = {
    ...commonOptions,
    scales: {
      x: {
        ticks: { color: textColor, font: { size: 11 } },
        grid: { color: gridColor },
      },
      y: {
        ticks: { color: textColor, font: { size: 11 }, stepSize: 1 },
        grid: { color: gridColor },
        beginAtZero: true,
      },
    },
  };

  // ─── Category doughnut chart ─────────────────────────────
  const categories = Object.keys(stats.byCategory) as (keyof typeof stats.byCategory)[];
  const doughnutData = {
    labels: categories,
    datasets: [
      {
        data: categories.map(c => stats.byCategory[c]),
        backgroundColor: categories.map(c => CATEGORY_COLORS[c] + 'cc'),
        borderColor: categories.map(c => CATEGORY_COLORS[c]),
        borderWidth: 2,
        hoverBorderWidth: 3,
        hoverOffset: 8,
      },
    ],
  };

  const doughnutOptions = {
    ...commonOptions,
    cutout: '65%',
    plugins: {
      ...commonOptions.plugins,
      legend: {
        position: 'bottom' as const,
        labels: { color: textColor, font: { size: 12 }, padding: 12 },
      },
    },
  };

  // ─── Priority bar chart ──────────────────────────────────
  const barData = {
    labels: ['High', 'Medium', 'Low'],
    datasets: [
      {
        label: 'Tasks by Priority',
        data: [stats.byPriority.High, stats.byPriority.Medium, stats.byPriority.Low],
        backgroundColor: ['rgba(239,68,68,0.8)', 'rgba(245,158,11,0.8)', 'rgba(16,185,129,0.8)'],
        borderColor: ['#ef4444', '#f59e0b', '#10b981'],
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
      },
    ],
  };

  const barOptions = {
    ...commonOptions,
    scales: {
      x: {
        ticks: { color: textColor },
        grid: { display: false },
      },
      y: {
        ticks: { color: textColor, stepSize: 1 },
        grid: { color: gridColor },
        beginAtZero: true,
      },
    },
    plugins: { ...commonOptions.plugins, legend: { display: false } },
  };

  // ─── Pending vs Completed bar ────────────────────────────
  const statusBarData = {
    labels: ['Completed', 'Today', 'Tomorrow'],
    datasets: [
      {
        label: 'Tasks',
        data: [
          tasks.filter(t => t.status === 'completed').length,
          tasks.filter(t => t.status === 'today').length,
          tasks.filter(t => t.status === 'tomorrow').length,
        ],
        backgroundColor: [
          'rgba(16,185,129,0.8)',
          'rgba(139,92,246,0.8)',
          'rgba(100,116,139,0.8)',
        ],
        borderColor: ['#10b981', '#8b5cf6', '#64748b'],
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
      },
    ],
  };

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Welcome back! 👋
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Here's an overview of your productivity progress.
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Tasks"
          value={stats.total}
          subtitle="All time"
          icon={Target}
          gradient="bg-gradient-to-br from-violet-500 to-indigo-600"
          iconBg="bg-white/20"
        />
        <StatsCard
          title="Completed"
          value={stats.completed}
          subtitle={`${stats.completionRate}% completion rate`}
          icon={CheckCircle2}
          gradient="bg-gradient-to-br from-emerald-500 to-teal-600"
          iconBg="bg-white/20"
        />
        <StatsCard
          title="Pending"
          value={stats.pending}
          subtitle="In progress & to do"
          icon={Clock}
          gradient="bg-gradient-to-br from-amber-500 to-orange-600"
          iconBg="bg-white/20"
        />
        <StatsCard
          title="Overdue"
          value={stats.overdue}
          subtitle={stats.overdue > 0 ? 'Needs attention' : 'All on track!'}
          icon={AlertTriangle}
          gradient={stats.overdue > 0
            ? "bg-gradient-to-br from-red-500 to-rose-600"
            : "bg-gradient-to-br from-slate-500 to-slate-600"
          }
          iconBg="bg-white/20"
        />
      </div>

      {/* Completion Rate Ring */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-4 h-4 text-violet-500" />
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Overall Progress</h2>
        </div>
        <div className="flex items-center gap-6">
          {/* Progress bar */}
          <div className="flex-1">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-slate-600 dark:text-slate-400 font-medium">Completion Rate</span>
              <span className="font-bold text-violet-600 dark:text-violet-400">{stats.completionRate}%</span>
            </div>
            <div className="h-3 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full transition-all duration-700"
                style={{ width: `${stats.completionRate}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-slate-400 mt-1">
              <span>0%</span>
              <span>100%</span>
            </div>
          </div>

          {/* Quick stat */}
          <div className="text-center flex-shrink-0">
            <div className="text-4xl font-black bg-gradient-to-br from-violet-600 to-indigo-500 bg-clip-text text-transparent">
              {stats.completionRate}%
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {stats.completed}/{stats.total} tasks
            </div>
          </div>
        </div>
      </div>

      {/* Charts grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Weekly completion line chart */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4 text-violet-500" />
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Weekly Activity</h2>
          </div>
          <Line data={lineData} options={lineOptions} />
        </div>

        {/* Category distribution doughnut */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
          <div className="flex items-center gap-2 mb-4">
            <PieChart className="w-4 h-4 text-indigo-500" />
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Tasks by Category</h2>
          </div>
          <div className="max-h-64 flex items-center justify-center">
            <Doughnut data={doughnutData} options={doughnutOptions} />
          </div>
        </div>

        {/* Priority bar chart */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-4 h-4 text-amber-500" />
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Tasks by Priority</h2>
          </div>
          <Bar data={barData} options={barOptions} />
        </div>

        {/* Status distribution bar chart */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Tasks by Status</h2>
          </div>
          <Bar data={statusBarData} options={{ ...barOptions, plugins: { ...barOptions.plugins, legend: { display: false } } }} />
        </div>
      </div>

      {/* Category breakdown list */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
        <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">Category Breakdown</h2>
        <div className="space-y-3">
          {categories.map(cat => {
            const count = stats.byCategory[cat];
            const pct = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
            return (
              <div key={cat}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{cat}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{count} tasks · {pct}%</span>
                </div>
                <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: CATEGORY_COLORS[cat],
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
