'use client';

import type { Habit } from '@/types/habit';
import HabitCard from './HabitCard';
import Image from 'next/image';

interface HabitListProps {
  habits: Habit[];
  onToggleComplete: (habit: Habit, date: string) => void;
  onEdit: (habitId: string, values: { name: string; description: string }) => void;
  onDelete: (habitId: string) => void;
}

export default function HabitList({
  habits,
  onToggleComplete,
  onEdit,
  onDelete,
}: HabitListProps) {
  if (habits.length === 0) {
    return (
      <div
        data-testid="empty-state"
        className="flex flex-col items-center justify-center py-20 text-center"
      >
        <div
          className="w-36 h-36 flex items-center justify-center mb-4"
        >
          <Image
            src="/icons/emptyList.png"
            alt="emptyList icon"
            width={200}
            height={200}
          />
        </div>
        <h3
          className="text-lg font-semibold text-gray-700"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Uh-oh,northing here. 
        </h3>
        <p className="mt-1 text-sm text-gray-600 max-w-xs">
          Let's create your first habit.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {habits.map((habit) => (
        <div key={habit.id} className="animate-slide-up">
          <HabitCard
            habit={habit}
            onToggleComplete={onToggleComplete}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </div>
      ))}
    </div>
  );
}
