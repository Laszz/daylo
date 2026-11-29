import type { Completion, DayStatus, Habit, HabitSchedule, RestPeriod } from '@/db/types';

import { isFuture } from './date';
import { isHabitScheduledOn, isRestDay } from './schedule';

export type DaySummary = {
  date: string;
  scheduled: Habit[];
  completed: number;
  total: number;
  status: DayStatus;
  isRestDay: boolean;
  isFuture: boolean;
};

export function completionKey(habitId: string, date: string) {
  return `${habitId}|${date}`;
}

export function completionValues(completions: Completion[]) {
  const values = new Map<string, number>();
  for (const item of completions) {
    values.set(completionKey(item.habitId, item.date), item.value);
  }
  return values;
}

export function isHabitComplete(habit: Habit, date: string, values: Map<string, number>) {
  const value = values.get(completionKey(habit.id, date)) ?? 0;
  if (habit.tracking === 'yesno') return value > 0;
  return value >= Math.max(1, habit.target);
}

export function isOptionalGoal(habit: Habit) {
  return habit.goal === 'weekly' || habit.goal === 'monthly';
}

function isAvailableOn(habit: Habit, date: string) {
  if (date < habit.createdAt.slice(0, 10)) return false;
  if (habit.deletedAt && date >= habit.deletedAt.slice(0, 10)) return false;
  return true;
}

function summaryStatus(
  rest: boolean,
  scheduled: Habit[],
  completed: number,
  optionalDone: boolean,
): DayStatus {
  if (rest) return 'rest';
  if (scheduled.length > 0) return completed === scheduled.length ? 'complete' : 'incomplete';
  return optionalDone ? 'complete' : 'empty';
}

export function getDaySummary(
  habits: Habit[],
  date: string,
  schedules: HabitSchedule[],
  restPeriods: RestPeriod[],
  values: Map<string, number>,
  today: string,
): DaySummary {
  const scheduled = habits.filter(
    (habit) => isAvailableOn(habit, date) && isHabitScheduledOn(habit, date, schedules),
  );
  const completed = scheduled.filter((habit) => isHabitComplete(habit, date, values)).length;
  const optionalDone = habits.some(
    (habit) =>
      isAvailableOn(habit, date) &&
      isOptionalGoal(habit) &&
      isHabitComplete(habit, date, values),
  );
  const rest = isRestDay(date, restPeriods);

  return {
    date,
    scheduled,
    completed,
    total: scheduled.length,
    status: summaryStatus(rest, scheduled, completed, optionalDone),
    isRestDay: rest,
    isFuture: isFuture(date, today),
  };
}
