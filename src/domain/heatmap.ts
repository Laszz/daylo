import type { Habit, HabitSchedule, RestPeriod } from '@/db/types';

import { isFuture, monthDays, monthOffset } from './date';
import { isHabitComplete } from './day';
import { isHabitScheduledOn, isRestDay } from './schedule';

export type HeatCell = {
  date: string;
  status: 'complete' | 'incomplete' | 'rest' | 'empty' | 'future';
};

export type Heatmap = {
  weeks: number;
  cells: HeatCell[];
};

export function buildMonthlyHabitHeatmap(
  habit: Habit,
  month: string,
  schedules: HabitSchedule[],
  restPeriods: RestPeriod[],
  values: Map<string, number>,
  today: string,
): Heatmap {
  const cells: HeatCell[] = Array.from({ length: monthOffset(month) }, () => ({
    date: '',
    status: 'empty',
  }));
  for (const date of monthDays(month)) {
    const status = isFuture(date, today)
      ? 'future'
      : isHabitComplete(habit, date, values)
        ? 'complete'
        : isRestDay(date, restPeriods)
          ? 'rest'
          : !isHabitScheduledOn(habit, date, schedules)
            ? 'empty'
            : 'incomplete';
    cells.push({ date, status });
  }
  return { weeks: 7, cells };
}
