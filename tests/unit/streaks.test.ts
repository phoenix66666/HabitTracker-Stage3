import { describe, it, expect } from 'vitest';
import { toggleHabitCompletion } from '@/lib/habits';
import type { Habit } from '@/types/habit';

function makeHabit(overrides: Partial<Habit> = {}): Habit {
  return {
    id: 'test-id',
    userId: 'user-1',
    name: 'Test Habit',
    description: '',
    frequency: 'daily',
    createdAt: new Date().toISOString(),
    completions: [],
    ...overrides,
  };
}

describe('toggleHabitCompletion', () => {
  it('adds a completion date when the date is not present', () => {
    const habit = makeHabit({ completions: [] });
    const result = toggleHabitCompletion(habit, '2026-04-15');
    expect(result.completions).toContain('2026-04-15');
    expect(result.completions).toHaveLength(1);
  });

  it('removes a completion date when the date already exists', () => {
    const habit = makeHabit({ completions: ['2026-04-15', '2026-04-16'] });
    const result = toggleHabitCompletion(habit, '2026-04-15');
    expect(result.completions).not.toContain('2026-04-15');
    expect(result.completions).toContain('2026-04-16');
  });

  it('does not mutate the original habit object', () => {
    const original = makeHabit({ completions: ['2026-04-15'] });
    const originalCompletions = [...original.completions];
    toggleHabitCompletion(original, '2026-04-16');
    expect(original.completions).toEqual(originalCompletions);
  });

  it('does not return duplicate completion dates', () => {
    // Adding an already-existing date should result in it being removed (toggle)
    const habit = makeHabit({ completions: ['2026-04-15', '2026-04-15'] });
    const result = toggleHabitCompletion(habit, '2026-04-15');
    // Toggling an existing date removes it
    expect(result.completions).not.toContain('2026-04-15');

    // Adding a new date to existing should not produce duplicates
    const habit2 = makeHabit({ completions: ['2026-04-14'] });
    const result2 = toggleHabitCompletion(habit2, '2026-04-15');
    const dateSet = new Set(result2.completions);
    expect(dateSet.size).toBe(result2.completions.length);
  });
});
