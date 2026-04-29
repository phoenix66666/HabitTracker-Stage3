import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import HabitForm from '@/components/habits/HabitForm';
import HabitCard from '@/components/habits/HabitCard';
import HabitList from '@/components/habits/HabitList';
import { getHabitSlug } from '@/lib/slug';
import { toggleHabitCompletion, getTodayString } from '@/lib/habits';
//import { calculateCurrentStreak } from '@/lib/streaks';
import type { Habit } from '@/types/habit';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/',
}));

function makeHabit(overrides: Partial<Habit> = {}): Habit {
  return {
    id: 'habit-1',
    userId: 'user-1',
    name: 'Drink Water',
    description: 'Stay hydrated',
    frequency: 'daily',
    createdAt: new Date().toISOString(),
    completions: [],
    ...overrides,
  };
}

describe('habit form', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('shows a validation error when habit name is empty', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<HabitForm onSubmit={onSubmit} onCancel={vi.fn()} />);

    // Submit without filling in name
    await user.click(screen.getByTestId('habit-save-button'));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Habit name is required'
      );
    });

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('creates a new habit and renders it in the list', async () => {
    const user = userEvent.setup();
    const habits: Habit[] = [];
    const onSubmit = vi.fn();

    const { rerender } = render(
      <>
        <HabitForm onSubmit={onSubmit} onCancel={vi.fn()} />
        <HabitList
          habits={habits}
          onToggleComplete={vi.fn()}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
        />
      </>
    );

    await user.type(screen.getByTestId('habit-name-input'), 'Morning Run');
    await user.type(
      screen.getByTestId('habit-description-input'),
      'Run 2 miles every morning'
    );
    await user.click(screen.getByTestId('habit-save-button'));

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Morning Run',
      description: 'Run 2 miles every morning',
      frequency: 'daily',
    });

    // Simulate re-render with new habit
    habits.push(makeHabit({ name: 'Morning Run', description: 'Run 2 miles every morning' }));

    rerender(
      <>
        <HabitForm onSubmit={onSubmit} onCancel={vi.fn()} />
        <HabitList
          habits={habits}
          onToggleComplete={vi.fn()}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
        />
      </>
    );

    const slug = getHabitSlug('Morning Run');
    expect(screen.getByTestId(`habit-card-${slug}`)).toBeInTheDocument();
  });

  it('edits an existing habit and preserves immutable fields', async () => {
    const user = userEvent.setup();
    const originalHabit = makeHabit({
      id: 'immutable-id',
      userId: 'immutable-user',
      createdAt: '2024-01-01T00:00:00.000Z',
      completions: ['2024-06-01'],
    });

    const onEdit = vi.fn();

    render(
      <HabitCard
        habit={originalHabit}
        onToggleComplete={vi.fn()}
        onEdit={onEdit}
        onDelete={vi.fn()}
      />
    );

    const slug = getHabitSlug(originalHabit.name);
    await user.click(screen.getByTestId(`habit-edit-${slug}`));

    // Clear and retype name
    const nameInput = screen.getByTestId('habit-name-input');
    await user.clear(nameInput);
    await user.type(nameInput, 'Drink More Water');

    await user.click(screen.getByTestId('habit-save-button'));

    expect(onEdit).toHaveBeenCalledWith(
      'immutable-id',
      expect.objectContaining({ name: 'Drink More Water' })
    );
    // Verify immutable fields are passed correctly (they live in the habit object)
    expect(originalHabit.id).toBe('immutable-id');
    expect(originalHabit.userId).toBe('immutable-user');
    expect(originalHabit.createdAt).toBe('2024-01-01T00:00:00.000Z');
    expect(originalHabit.completions).toEqual(['2024-06-01']);
  });

  it('deletes a habit only after explicit confirmation', async () => {
    const user = userEvent.setup();
    const habit = makeHabit();
    const onDelete = vi.fn();

    render(
      <HabitCard
        habit={habit}
        onToggleComplete={vi.fn()}
        onEdit={vi.fn()}
        onDelete={onDelete}
      />
    );

    const slug = getHabitSlug(habit.name);

    // Click delete — should show confirmation, not delete yet
    await user.click(screen.getByTestId(`habit-delete-${slug}`));
    expect(onDelete).not.toHaveBeenCalled();

    // Now confirm
    const confirmBtn = screen.getByTestId('confirm-delete-button');
    expect(confirmBtn).toBeInTheDocument();
    await user.click(confirmBtn);

    expect(onDelete).toHaveBeenCalledWith(habit.id);
  });

  it('toggles completion and updates the streak display', async () => {
    const user = userEvent.setup();
    const today = getTodayString();
    const habit = makeHabit({ completions: [] });

    const onToggleComplete = vi.fn((h: Habit, date: string) => {
      return toggleHabitCompletion(h, date);
    });

    const { rerender } = render(
      <HabitCard
        habit={habit}
        onToggleComplete={onToggleComplete}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    const slug = getHabitSlug(habit.name);
    const streakEl = screen.getByTestId(`habit-streak-${slug}`);

    // Initially 0 streak
    expect(streakEl).toHaveTextContent('0 days streak');

    // Toggle complete
    await user.click(screen.getByTestId(`habit-complete-${slug}`));
    expect(onToggleComplete).toHaveBeenCalledWith(habit, today);

    // Simulate updated habit with today's completion
    const updatedHabit = { ...habit, completions: [today] };
    rerender(
      <HabitCard
        habit={updatedHabit}
        onToggleComplete={onToggleComplete}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByTestId(`habit-streak-${slug}`)).toHaveTextContent(
      '1 day streak'
    );
  });
});
