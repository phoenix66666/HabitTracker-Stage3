import type { Habit } from '../types/habit';
import { getHabits, saveHabits, getHabitsForUser } from './storage';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function getTodayString(): string {
  const d = new Date().toLocaleString('sv').slice(0,10);
  return d;
}

export function createHabit(
  userId: string,
  name: string,
  description: string
): Habit {
  const habit: Habit = {
    id: generateId(),
    userId,
    name: name.trim(),
    description: description.trim(),
    frequency: 'daily',
    createdAt: new Date().toISOString(),
    completions: [],
  };

  const habits = getHabits();
  saveHabits([...habits, habit]);
  return habit;
}

export function updateHabit(
  habitId: string,
  updates: Pick<Habit, 'name' | 'description'>
): Habit | null {
  const habits = getHabits();
  const index = habits.findIndex((h) => h.id === habitId);
  if (index === -1) return null;

  const updated: Habit = {
    ...habits[index],
    name: updates.name.trim(),
    description: updates.description.trim(),
  };

  const next = [...habits];
  next[index] = updated;
  saveHabits(next);
  return updated;
}

export function deleteHabit(habitId: string): void {
  const habits = getHabits();
  saveHabits(habits.filter((h) => h.id !== habitId));
}


export function toggleHabitCompletion(habit: Habit, date: string): Habit {
  const completions = habit.completions.filter((d) => d !== date);
  if (!habit.completions.includes(date)) {
    completions.push(date);
  }

  return { ...habit, completions };
}

export function persistHabitCompletion(habit: Habit, date: string): Habit {
  const updated = toggleHabitCompletion(habit, date);
  const habits = getHabits();
  const next = habits.map((h) => (h.id === updated.id ? updated : h));
  saveHabits(next);
  return updated;
}

export { getHabitsForUser };
