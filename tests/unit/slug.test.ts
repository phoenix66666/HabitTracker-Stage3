import { describe, it, expect } from 'vitest';
import { getHabitSlug } from '@/lib/slug';

describe('getHabitSlug', () => {
  it('returns lowercase hyphenated slug for a basic habit name', () => {
    expect(getHabitSlug('Drink Water')).toBe('drink-water');
    expect(getHabitSlug('Read Books')).toBe('read-books');
    expect(getHabitSlug('Take a nap')).toBe('take-a-nap');
    expect(getHabitSlug('User 123 Habit')).toBe('user-123-habit');
  });

  it('trims outer spaces and collapses repeated internal spaces', () => {
    expect(getHabitSlug('  Drink Water  ')).toBe('drink-water');
    expect(getHabitSlug('Read   Books')).toBe('read-books');
    expect(getHabitSlug('  Go   Running  ')).toBe('go-running');
  });

  it('removes non alphanumeric characters except hyphens', () => {
    expect(getHabitSlug('Drink 8 Glasses!')).toBe('drink-8-glasses');
    expect(getHabitSlug('Eat-food (daily)')).toBe('eat-food-daily');
    expect(getHabitSlug('Read & Book')).toBe('read-book');
    // Consecutive hyphens from removed chars are collapsed
    expect(getHabitSlug('Morning -- User')).toBe('morning-user');
  });
});
