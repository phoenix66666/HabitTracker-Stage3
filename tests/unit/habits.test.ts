import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { calculateCurrentStreak } from '@/lib/streaks';
import { getTodayString } from '@/lib/habits';
import { updateHabit, createHabit, deleteHabit } from '@/lib/habits';
import * as habitsModule from '@/lib/storage';
import * as idModule from '@/lib/auth';
import { Habit } from '@/types/habit'


describe('deleteHabit', () => {
  it('should remove the habit with the given ID from the habits array', () => {
    // Mock the getHabits and saveHabits functions
    const mockHabits: Habit[] = [
      { id: '1', userId: 'user-1', name: 'Habit 1', description: 'Description 1', frequency: 'daily', createdAt: '2026-04-01T00:00:00.000Z', completions: [] },
      { id: '2', userId: 'user-2', name: 'Habit 2', description: 'Description 2', frequency: 'daily', createdAt: '2026-04-02T00:00:00.000Z', completions: [] },
      { id: '3', userId: 'user-3', name: 'Habit 3', description: 'Description 3', frequency: 'daily', createdAt: '2026-04-03T00:00:00.000Z', completions: [] },
    ];
    vi.spyOn(habitsModule, 'getHabits').mockReturnValue(mockHabits);
    const saveHabitsMock = vi.fn();
    vi.spyOn(habitsModule, 'saveHabits').mockImplementation(saveHabitsMock);

    // Call the deleteHabit function
    deleteHabit('2');

    // Verify that the saveHabits function was called with the correct argument
    expect(saveHabitsMock).toHaveBeenCalledWith([
      { id: '1', userId: 'user-1', name: 'Habit 1', description: 'Description 1', frequency: 'daily', createdAt: '2026-04-01T00:00:00.000Z', completions: [] },
      { id: '3', userId: 'user-3', name: 'Habit 3', description: 'Description 3', frequency: 'daily', createdAt: '2026-04-03T00:00:00.000Z', completions: [] },
    ]);
  });
});

describe('createHabit', () => {

  beforeEach(() => {
    vi.spyOn(idModule, 'generateId').mockReturnValue('1777487787548-edyeoyi');
    vi.spyOn(habitsModule, 'getHabits').mockReturnValue([
      { id: '1', userId: 'user-1', name: 'Habit 1', description: 'Description 1', frequency: 'daily', createdAt: '2026-04-01T00:00:00.000Z', completions: [] },
      { id: '2', userId: 'user-2', name: 'Habit 2', description: 'Description 2', frequency: 'daily', createdAt: '2026-04-02T00:00:00.000Z', completions: [] },
    ]);
    vi.spyOn(habitsModule, 'saveHabits').mockImplementation(() => { });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should create a new habit', () => {
    const userId = 'user-3';
    const name = '   New Habit   ';
    const description = '   New Description   ';

    const result = createHabit(userId, name, description);

    expect(result).toMatchObject({

      userId: 'user-3',
      name: 'New Habit',
      description: 'New Description',
      frequency: 'daily',
      createdAt: expect.any(String),
      completions: [],
    });

    expect(habitsModule.getHabits).toHaveBeenCalled();
    expect(habitsModule.saveHabits).toHaveBeenCalled();
  });

  it('should trim the name and description before creating the habit', () => {
    const userId = 'user-3';
    const name = '   New Habit   ';
    const description = '   New Description   ';

    const result = createHabit(userId, name, description);

    expect(result.name).toBe('New Habit');
    expect(result.description).toBe('New Description');
  });
});

describe('updateHabit', () => {
  const mockHabits: Habit[] = [
    { id: '1', userId: 'u1', frequency: 'daily', createdAt: '2026-04-11', name: 'Habit 1', description: 'Description 1', completions: [] },
    { id: '2', userId: 'u1', frequency: 'daily', createdAt: '2026-04-11', name: 'Habit 2', description: 'Description 2', completions: [] },
    { id: '3', userId: 'u1', frequency: 'daily', createdAt: '2026-04-11', name: 'Habit 3', description: 'Description 3', completions: [] },

  ];

  beforeEach(() => {
    vi.spyOn(habitsModule, 'getHabits').mockReturnValue(mockHabits);
    vi.spyOn(habitsModule, 'saveHabits').mockImplementation(() => { });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should update an existing habit', () => {
    const habitId = '2';
    const updates = { name: 'Updated Habit 2', description: 'Updated Description 2' };

    const result = updateHabit(habitId, updates);

    expect(result).toEqual({
      id: '2',
      name: 'Updated Habit 2',
      description: 'Updated Description 2',
      userId: 'u1',
      frequency: 'daily',
      createdAt: '2026-04-11',
      completions: []
    });

    expect(habitsModule.saveHabits).toHaveBeenCalledWith([
      { id: '1', userId: 'u1', frequency: 'daily', createdAt: '2026-04-11', name: 'Habit 1', description: 'Description 1', completions: [] },
      { id: '2', userId: 'u1', frequency: 'daily', createdAt: '2026-04-11', name: 'Updated Habit 2', description: 'Updated Description 2', completions: [] },
      { id: '3', userId: 'u1', frequency: 'daily', createdAt: '2026-04-11', name: 'Habit 3', description: 'Description 3', completions: [] },
    ]);
  });

  it('should return null if the habit is not found', () => {
    const habitId = '4';
    const updates = { name: 'Updated Habit 4', description: 'Updated Description 4' };

    const result = updateHabit(habitId, updates);

    expect(result).toBeNull();
    expect(habitsModule.saveHabits).not.toHaveBeenCalled();
  });

  it('should trim the name and description before updating', () => {
    const habitId = '2';
    const updates = { name: '   Updated Habit 2   ', description: '   Updated Description 2   ' };

    const result = updateHabit(habitId, updates);

    expect(result).toEqual({
      id: '2',
      name: 'Updated Habit 2',
      description: 'Updated Description 2',
      userId: 'u1',
      frequency: 'daily',
      createdAt: '2026-04-11',
      completions: []
    });
  });
});



describe('getTodayString', () => {
  it('returns today date string', () => {
    expect(getTodayString()).toBe(new Date().toLocaleString('sv').slice(0, 10));
  });
})

describe('calculateCurrentStreak', () => {
  it('returns 0 for empty completions', () => {
    expect(calculateCurrentStreak([], '2026-04-01')).toBe(0);
  });

  it('returns 1 when only today is completed', () => {
    expect(calculateCurrentStreak(['2026-04-15'], '2026-04-15')).toBe(1);
  });

  it('returns 0 when today is not completed', () => {
    expect(calculateCurrentStreak(['2026-04-14'], '2026-04-15')).toBe(0);
  });

  it('returns 2 for today and yesterday', () => {
    expect(
      calculateCurrentStreak(['2026-04-14', '2026-04-15'], '2026-04-15')
    ).toBe(2);
  });

  it('returns 1 when today and two days ago are completed but yesterday is not', () => {
    expect(
      calculateCurrentStreak(['2026-04-13', '2026-04-15'], '2026-04-15')
    ).toBe(1);
  });

  it('deduplicates completion dates before calculating', () => {
    expect(
      calculateCurrentStreak(
        ['2026-04-14', '2026-04-14', '2026-04-15', '2026-04-15'],
        '2026-04-15'
      )
    ).toBe(2);
  });

  it('calculates a long streak correctly', () => {
    const completions = [
      '2026-04-20',
      '2026-04-21',
      '2026-04-22',
      '2026-04-23',
      '2026-04-24',
      '2026-04-25',
      '2026-04-26',
      '2026-04-27',
    ];
    expect(calculateCurrentStreak(completions, '2026-04-27')).toBe(8);
  });
});
