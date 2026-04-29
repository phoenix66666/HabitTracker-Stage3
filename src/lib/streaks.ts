/**
 * Calculates the current consecutive streak for a habit.
 *
 * Rules:
 * - Removes duplicates before calculating
 * - Sorts by date before logic
 * - If today is not completed, returns 0
 * - If today is completed, counts consecutive calendar days backwards from today
**/
export function calculateCurrentStreak(
  completions: string[],
  today?: string
): number {
  const todayDate =
    today ??
    (() => {
      const d = new Date().toLocaleString('sv').slice(0,10);
      return d;
    })();

  // Deduplicate
   const uniqueDates = [...new Set(completions)];

  if (!uniqueDates.includes(todayDate)) {
    return 0;
  }

  // Sort ascending
  uniqueDates.sort();

  // Walk backwards from today counting consecutive days
  let streak = 0;
  let cursor = new Date(todayDate + 'T00:00:00');

  while (true) {
    const y = cursor.getFullYear();
    const m = String(cursor.getMonth() + 1).padStart(2, '0');
    const d = String(cursor.getDate()).padStart(2, '0');
    const dateStr = `${y}-${m}-${d}`;

    if (!uniqueDates.includes(dateStr)) break;

    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}



