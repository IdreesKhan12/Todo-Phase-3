'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import TaskList from '@/components/tasks/TaskList';
import TaskModal from '@/components/tasks/TaskModal';
import { API_CONFIG } from '@/config/api';

interface Task {
  id: number;
  title: string;
  description?: string;
  completed: boolean;
  due_date?: string | null;
  created_at: string;
  updated_at: string;
  user_id: string;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [error, setError] = useState('');

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => {
    if (user) loadTasks();
  }, [user]);

  const loadTasks = async () => {
    if (!user) return;
    try {
      setLoadingTasks(true);
      setError('');
      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.TASKS.LIST(user.id)}`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('better-auth-session-token')}`,
            'Content-Type': 'application/json',
          },
        }
      );
      if (response.ok) {
        setTasks(await response.json());
      } else {
        setError('Failed to load tasks');
      }
    } catch (err) {
      setError('Error loading tasks');
      console.error(err);
    } finally {
      setLoadingTasks(false);
    }
  };

  const openCreateModal = () => {
    setEditingTask(null);
    setShowModal(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingTask(null);
  };

  // Task summary counts
  const today = new Date().toISOString().split('T')[0];
  const overdueCount = tasks.filter(t => !t.completed && t.due_date && t.due_date < today).length;
  const upcomingCount = tasks.filter(t => !t.completed && (!t.due_date || t.due_date >= today)).length;
  const completedCount = tasks.filter(t => t.completed).length;

  return (
    <main className="py-6 px-4 sm:px-6 lg:px-8">
      {/* Header with Create Task button */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-text-primary dark:text-text-primary">My Tasks</h2>
          {tasks.length > 0 && (
            <div className="flex flex-wrap items-center gap-3 md:gap-4 mt-2">
              {overdueCount > 0 && (
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-red-500"></span>
                  <span className="text-xs font-medium text-text-secondary dark:text-text-secondary">
                    {overdueCount} overdue
                  </span>
                </div>
              )}
              {upcomingCount > 0 && (
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                  <span className="text-xs font-medium text-text-secondary dark:text-text-secondary">
                    {upcomingCount} upcoming
                  </span>
                </div>
              )}
              {completedCount > 0 && (
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-green-500"></span>
                  <span className="text-xs font-medium text-text-secondary dark:text-text-secondary">
                    {completedCount} completed
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
        <button
          onClick={openCreateModal}
          className="w-full md:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[44px] text-sm font-medium text-white bg-accent-primary dark:bg-accent-primary rounded-lg hover:opacity-90 shadow-sm transition-opacity"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Create Task
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Task list */}
      {loadingTasks ? (
        <div className="flex justify-center items-center h-40">
          <p className="text-text-muted dark:text-text-muted">Loading tasks...</p>
        </div>
      ) : (
        <TaskList
          tasks={tasks}
          onTaskUpdated={loadTasks}
          onTaskDeleted={loadTasks}
          onEditTask={openEditModal}
        />
      )}

      {/* Modal for Create / Edit */}
      <TaskModal
        isOpen={showModal}
        onClose={closeModal}
        onSuccess={loadTasks}
        editTask={editingTask}
      />
    </main>
  );
}
