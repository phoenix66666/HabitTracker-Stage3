'use client';

import { useState } from 'react';
import type { Habit } from '@/types/habit';
import { validateHabitName } from '@/lib/validators';

interface HabitFormProps {
  initialValues?: Pick<Habit, 'name' | 'description' | 'frequency'>;
  onSubmit: (values: { name: string; description: string; frequency: 'daily' }) => void;
  onCancel: () => void;
  submitLabel?: string;
}

export default function HabitForm({
  initialValues,
  onSubmit,
  onCancel,
  submitLabel = 'Save habit',
}: HabitFormProps) {
  const [name, setName] = useState(initialValues?.name ?? '');
  const [description, setDescription] = useState(initialValues?.description ?? '');
  const [frequency] = useState<'daily'>('daily');
  const [nameError, setNameError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const validation = validateHabitName(name);
    if (!validation.valid) {
      setNameError(validation.error);
      return;
    }
    setNameError(null);
    onSubmit({ name: validation.value, description, frequency });
  }

  return (
    <form
      data-testid="habit-form"
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4"
    >
      <div>
        <label
          htmlFor="habit-name"
          className="block text-sm font-medium text-gray-700 mb-1.5"
        >
          Habit name <span className="text-red-500">*</span>
        </label>
        <input
          id="habit-name"
          data-testid="habit-name-input"
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (nameError) setNameError(null);
          }}
          className="input-field"
          placeholder="e.g. Drink 8 glasses of water"
          maxLength={100}
          aria-describedby={nameError ? 'habit-name-error' : undefined}
          aria-invalid={!!nameError}
        />
        {nameError && (
          <p
            id="habit-name-error"
            role="alert"
            className="mt-1.5 text-sm text-red-600"
          >
            {nameError}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="habit-description"
          className="block text-sm font-medium text-gray-700 mb-1.5"
        >
          Description{' '}
          <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <textarea
          id="habit-description"
          data-testid="habit-description-input"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="input-field resize-none"
          rows={3}
          placeholder="Why does this habit matter to you?"
        />
      </div>

      <div>
        <label
          htmlFor="habit-frequency"
          className="block text-sm font-medium text-gray-700 mb-1.5"
        >
          Frequency
        </label>
        <select
          id="habit-frequency"
          data-testid="habit-frequency-select"
          value={frequency}
          disabled
          className="input-field cursor-not-allowed opacity-70"
        >
          <option value="daily">Daily</option>
        </select>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="btn-ghost flex-1"
        >
          Cancel
        </button>
        <button
          type="submit"
          data-testid="habit-save-button"
          className="btn-primary flex-1"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
