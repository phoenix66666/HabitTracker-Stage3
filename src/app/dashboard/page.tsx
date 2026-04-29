'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '../../components/shared/ProtectedRoute';
import HabitForm from '../../components/habits/HabitForm';
import HabitList from '../../components/habits/HabitList';
import { getCurrentSession, logOut } from '@/lib/auth';
import {
  createHabit,
  updateHabit,
  deleteHabit,
  persistHabitCompletion,
  getHabitsForUser,
} from '@/lib/habits';
import { ROUTES } from '@/lib/constants';
import type { Habit } from '@/types/habit';
import type { Session } from '@/types/auth';
import Image from 'next/image';

function DashboardContent() {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [showForm, setShowForm] = useState(false);

  const loadHabits = useCallback((userId: string) => {
    setHabits(getHabitsForUser(userId));
  }, []);

  useEffect(() => {
    const s = getCurrentSession();
    if (s) {
      setSession(s);
      loadHabits(s.userId);
    }
  }, [loadHabits]);

  function handleLogout() {
    logOut();
    router.push(ROUTES.LOGIN);
  }

  function handleCreateHabit(values: { name: string; description: string; frequency: 'daily' }) {
    if (!session) return;
    createHabit(session.userId, values.name, values.description);
    loadHabits(session.userId);
    setShowForm(false);
  }

  function handleEditHabit(
    habitId: string,
    values: { name: string; description: string }
  ) {
    updateHabit(habitId, values);
    if (session) loadHabits(session.userId);
  }

  function handleDeleteHabit(habitId: string) {
    deleteHabit(habitId);
    if (session) loadHabits(session.userId);
  }

  function handleToggleComplete(habit: Habit, date: string) {
    const updated = persistHabitCompletion(habit, date);
    setHabits((prev) => prev.map((h) => (h.id === updated.id ? updated : h)));
  }

  const today = new Date();

  const dateLabel = today.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const completedToday = habits.filter((h) =>
    h.completions.includes(
        today.toLocaleString('sv').slice(0, 10)
    )
  ).length;

  return (
    <div
      data-testid="dashboard-page"
      className="min-h-screen"
      style={{ background: 'var(--color-bg)' }}
    >
      {/* Header */}
      <header
        className="sticky top-0 z-10 border-b"
        style={{
          background: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="w-12 h-12  flex items-center justify-center"
            >
              <Image
                src="/icons/icon-192.png"
                alt="habit logo"
                width={200}
                height={200}
              />
            </div>
            <span
              className="font-bold text-gray-900"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Habit Tracker
            </span>
          </div>

          <button
            data-testid="auth-logout-button"
            onClick={handleLogout}
            className="btn-ghost bg-blue-700 text-white text-sm py-1.5 px-3"
            aria-label="Log out"
          >
            Log out
          </button>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6">
        {/* Date + summary */}
        <div className="mb-6 text-center">
          <h2
            className="text-2xl font-bold text-blue-950 mt-0.5"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {session?.email?.split('@')[0]}&apos;s habits
          </h2>

          <p className="text-sm text-blue-700">{dateLabel}</p>

          {habits.length > 0 && (
            <p className="text-sm text-blue-700">
              {completedToday} of {habits.length} completed today
            </p>
          )}

        </div>

        {/* Create habit button / form */}
        {showForm ? (
          <div className="card p-5 mb-4 animate-slide-up border-blue-200 border-2">
            <h3
              className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4"
            >
              New habit
            </h3>
            <HabitForm
              onSubmit={handleCreateHabit}
              onCancel={() => setShowForm(false)}
              submitLabel="Create habit"
            />
          </div>
        ) : (
          <div className="flex justify-center">
            <button
              data-testid="create-habit-button"
              onClick={() => setShowForm(true)}
              className="w-full mb-4 mt-0 px-4 py-2 bg-blue-50 
            text-blue-600 rounded-2xl border-2 border-blue-200 text-sm 
            font-medium transition-all duration-150 
            hover:border-blue-500 hover:text-forest-700"
            >
              + Add a new habit
            </button>
          </div>
        )}

        {/* Habits */}
        <HabitList
          habits={habits}
          onToggleComplete={handleToggleComplete}
          onEdit={handleEditHabit}
          onDelete={handleDeleteHabit}
        />
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
