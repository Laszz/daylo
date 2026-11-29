import type { Completion, Habit, HabitSchedule, RestPeriod, StreakState } from '@/db/types';

import { addDays } from './date';
import { completionValues, getDaySummary } from './day';

export type StreakResult = {
  current: number;
  best: number;
  state: StreakState;
};

const MAX_DAYS = 3_660;

export function getStreak(
  habits: Habit[],
  today: string,
  schedules: HabitSchedule[],
  restPeriods: RestPeriod[],
  completions: Completion[],
): StreakResult {
  if (habits.length === 0) return { current: 0, best: 0, state: 'neutral' };

  const values = completionValues(completions);
  const earliest = habits.reduce(
    (min, habit) => {
      const created = habit.createdAt.slice(0, 10);
      return created < min ? created : min;
    },
    today,
  );
  const summaryAt = (date: string) =>
    getDaySummary(habits, date, schedules, restPeriods, values, today);

  let current = 0;
  let cursor = today;
  let guard = 0;
  while (cursor >= earliest && guard < MAX_DAYS) {
    const summary = summaryAt(cursor);
    if (summary.status === 'complete') {
      current += 1;
      cursor = addDays(cursor, -1);
    } else if (summary.status === 'rest' || summary.status === 'empty') {
      cursor = addDays(cursor, -1);
    } else if (cursor === today) {
      cursor = addDays(cursor, -1);
    } else {
      break;
    }
    guard += 1;
  }

  let best = 0;
  let run = 0;
  cursor = earliest;
  guard = 0;
  while (cursor <= today && guard < MAX_DAYS) {
    const summary = summaryAt(cursor);
    if (summary.status === 'complete') {
      run += 1;
      if (run > best) best = run;
    } else if (summary.status === 'incomplete' && cursor !== today) {
      run = 0;
    }
    cursor = addDays(cursor, 1);
    guard += 1;
  }

  const todayStatus = summaryAt(today).status;
  let state: StreakState = 'neutral';
  if (current > 0) {
    if (todayStatus === 'complete') state = 'active';
    else if (todayStatus === 'rest' || todayStatus === 'empty') state = 'frozen';
    else state = 'inactive';
  }

  return { current, best, state };
}
