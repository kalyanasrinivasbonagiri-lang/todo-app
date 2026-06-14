// ============================================================
// Toast Notification Component
// ============================================================

import { CheckCircle2, XCircle, Info, AlertTriangle, X } from 'lucide-react';
import type { Toast as ToastType } from '../../types/task';
import { useTaskContext } from '../../context/TaskContext';

const TOAST_CONFIG = {
  success: {
    icon: CheckCircle2,
    bg: 'bg-emerald-500/10 dark:bg-emerald-400/10',
    border: 'border-emerald-500/30',
    text: 'text-emerald-700 dark:text-emerald-400',
    icon_color: 'text-emerald-500',
  },
  error: {
    icon: XCircle,
    bg: 'bg-red-500/10 dark:bg-red-400/10',
    border: 'border-red-500/30',
    text: 'text-red-700 dark:text-red-400',
    icon_color: 'text-red-500',
  },
  info: {
    icon: Info,
    bg: 'bg-blue-500/10 dark:bg-blue-400/10',
    border: 'border-blue-500/30',
    text: 'text-blue-700 dark:text-blue-400',
    icon_color: 'text-blue-500',
  },
  warning: {
    icon: AlertTriangle,
    bg: 'bg-amber-500/10 dark:bg-amber-400/10',
    border: 'border-amber-500/30',
    text: 'text-amber-700 dark:text-amber-400',
    icon_color: 'text-amber-500',
  },
};

function ToastItem({ toast }: { toast: ToastType }) {
  const { dismissToast } = useTaskContext();
  const config = TOAST_CONFIG[toast.type];
  const Icon = config.icon;

  return (
    <div
      className={`
        flex items-center gap-3 px-4 py-3 rounded-xl border backdrop-blur-sm
        shadow-lg min-w-[280px] max-w-sm
        ${config.bg} ${config.border}
        animate-slide-in
      `}
      role="alert"
    >
      <Icon className={`w-5 h-5 flex-shrink-0 ${config.icon_color}`} />
      <p className={`text-sm font-medium flex-1 ${config.text}`}>{toast.message}</p>
      <button
        onClick={() => dismissToast(toast.id)}
        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors flex-shrink-0"
        aria-label="Dismiss notification"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export function ToastContainer() {
  const { toasts } = useTaskContext();
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-6 right-6 z-50 flex flex-col gap-2"
      aria-live="polite"
      aria-label="Notifications"
    >
      {toasts.map(toast => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
}
