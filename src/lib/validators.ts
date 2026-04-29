import { HABIT_NAME_MAX_LENGTH } from './constants';

export type ValidationResult = {
  valid: boolean;
  value: string;
  error: string | null;
};

export function validateHabitName(name: string): ValidationResult {
  const trimmed = name.trim();

  if (!trimmed) {
    return { valid: false, value: trimmed, error: 'Habit name is required' };
  }

  if (trimmed.length > HABIT_NAME_MAX_LENGTH) {
    return {
      valid: false,
      value: trimmed,
      error: `Habit name must be ${HABIT_NAME_MAX_LENGTH} characters or fewer`,
    };
  }

  return { valid: true, value: trimmed, error: null };
}
