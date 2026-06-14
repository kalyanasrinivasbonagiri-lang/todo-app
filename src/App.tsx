// ============================================================
// App.tsx - Root component wiring all providers and pages
// ============================================================

import { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { TaskProvider, useTaskContext } from './context/TaskContext';
import { Navbar } from './components/layout/Navbar';
import { AnalyticsDashboard } from './components/dashboard/AnalyticsDashboard';
import { TasksPage } from './pages/TasksPage';
import { TaskFormModal } from './components/tasks/TaskFormModal';
import { ToastContainer } from './components/ui/Toast';

// ─── Inner App (needs context) ───────────────────────────────
function AppContent() {
  const { appView } = useTaskContext();
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      {/* Top navigation */}
      <Navbar onAddTask={() => setIsModalOpen(true)} />

      {/* Main content */}
      <main className="max-w-screen-xl mx-auto px-4 sm:px-6 py-6">
        {appView === 'dashboard' ? (
          <AnalyticsDashboard />
        ) : (
          <TasksPage
            onAddTask={() => setIsModalOpen(true)}
            isModalOpen={isModalOpen}
            editingTask={null}
            onCloseModal={() => setIsModalOpen(false)}
          />
        )}
      </main>

      {/* Create task modal */}
      {isModalOpen && (
        <TaskFormModal task={null} onClose={() => setIsModalOpen(false)} />
      )}

      {/* Toast notifications */}
      <ToastContainer />
    </div>
  );
}

// ─── Root App with providers ─────────────────────────────────
export default function App() {
  return (
    <ThemeProvider>
      <TaskProvider>
        <AppContent />
      </TaskProvider>
    </ThemeProvider>
  );
}
