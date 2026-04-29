'use client';

import { useState } from 'react';
import type { Habit } from '@/types/habit';
import { getHabitSlug } from '@/lib/slug';
import { calculateCurrentStreak } from '@/lib/streaks';
import { getTodayString } from '@/lib/habits';
import HabitForm from './HabitForm';
import Image from 'next/image';

interface HabitCardProps {
  habit: Habit;
  onToggleComplete: (habit: Habit, date: string) => void;
  onEdit: (habitId: string, values: { name: string; description: string }) => void;
  onDelete: (habitId: string) => void;
}

export default function HabitCard({
  habit,
  onToggleComplete,
  onEdit,
  onDelete,
}: HabitCardProps) {
  const slug = getHabitSlug(habit.name);
  const today = getTodayString();
  const isCompletedToday = habit.completions.includes(today);
  const streak = calculateCurrentStreak(habit.completions, today);

  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  if (editing) {
    return (
      <div className="card p-5 animate-slide-up border-blue-200 border-2">
        <h3
          className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4"
        >
          Edit habit
        </h3>
        <HabitForm
          initialValues={habit}
          onSubmit={(values) => {
            onEdit(habit.id, values);
            setEditing(false);
          }}
          onCancel={() => setEditing(false)}
          submitLabel="Update habit"
        />
      </div>
    );
  }

  return (
    <div
      data-testid={`habit-card-${slug}`}
      className={`card p-5 transition-all duration-200 ${isCompletedToday
          ? 'border-blue-300 bg-blue-50'
          : 'hover:border-gray-200 hover:shadow-md'
        }`}
    >
      <div className="flex items-start gap-4">
        {/* Complete toggle */}
        <button
          data-testid={`habit-complete-${slug}`}
          onClick={() => onToggleComplete(habit, today)}
          className={`mt-0.5 flex-shrink-0 w-6 h-6  border-2 flex items-center justify-center transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 ${isCompletedToday
              ? 'bg-blue-600 border-blue-400 animate-check-bounce'
              : 'border-gray-300 hover:border-blue-400'
            }`}
          aria-label={
            isCompletedToday
              ? `Mark ${habit.name} as incomplete`
              : `Mark ${habit.name} as complete`
          }
          aria-pressed={isCompletedToday}
        >
          {isCompletedToday && (
            <h1 className="text-white"> &#10004;</h1>
          )}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0 break-all">
          <h3
            className={`font-semibold text-base leading-tight ${isCompletedToday ? 'line-through text-gray-400' : 'text-gray-900'
              }`}
          >
            {habit.name}
          </h3>
          {habit.description && (
            <p className="mt-0.5 text-sm text-gray-600 leading-relaxed">
              {habit.description}
            </p>
          )}

          {/* Streak */}
          <div
            data-testid={`habit-streak-${slug}`}
            className="mt-2 flex items-center gap-1.5"
            aria-label={`Current streak: ${streak} day${streak !== 1 ? 's' : ''}`}
          >
            <span className="text-base" aria-hidden="true">
              {streak > 0 ? <span className="text-orange-700 text-2xl">🗲</span> : '○'}
            </span>
            <span
              className={`text-sm font-medium ${streak > 0 ? 'text-blue-700' : 'text-gray-400'
                }`}
            >
              {streak} day{streak !== 1 ? 's' : ''} streak
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            data-testid={`habit-edit-${slug}`}
            onClick={() => setEditing(true)}
            className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
            aria-label={`Edit ${habit.name}`}
          >
            <Image
              src="/icons/edit.png"
              alt="edit icon"
              width={20}
              height={20}
            />
          </button>
          <button
            data-testid={`habit-delete-${slug}`}
            onClick={() => setConfirmingDelete(true)}
            className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
            aria-label={`Delete ${habit.name}`}
          >
            <Image
              src="/icons/delete.png"
              alt="edit icon"
              width={20}
              height={20}
            />
          </button>
        </div>
      </div>

      {/* Delete confirmation */}
      {confirmingDelete && (
        <div className="mt-4 pt-4 border-t border-red-100">
          <p className="text-sm text-gray-700 mb-3">
            Delete <strong>{habit.name}</strong>? This cannot be undone.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirmingDelete(false)}
              className="btn-ghost text-sm py-1.5 px-4 flex-1"
            >
              Keep it
            </button>
            <button
              type="button"
              data-testid="confirm-delete-button"
              onClick={() => {
                onDelete(habit.id);
                setConfirmingDelete(false);
              }}
              className="btn-danger text-sm py-1.5 px-4 flex-1"
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
