import type { SQLiteDatabase } from 'expo-sqlite';

import { listHabits, listSchedules } from './habits';
import { listCompletions } from './logs';
import { listMilestones } from './milestones';
import { listRestPeriods } from './rest-days';

export async function loadDayData(db: SQLiteDatabase) {
  const [habits, schedules, restPeriods, completions, milestones] = await Promise.all([
    listHabits(db, true),
    listSchedules(db),
    listRestPeriods(db),
    listCompletions(db),
    listMilestones(db),
  ]);
  return { habits, schedules, restPeriods, completions, milestones };
}

export type DayData = Awaited<ReturnType<typeof loadDayData>>;
