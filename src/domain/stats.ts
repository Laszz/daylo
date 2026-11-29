import type { Completion, Habit, HabitSchedule, RestPeriod } from '@/db/types';

import { addDays, weekdayIndex } from './date';
import { completionValues, getDaySummary, isHabitComplete } from './day';
export type TopHabit = {
  habit: Habit;
  checkIns: number;
  averageMinutes: number;
};

export type StatsSummary = {
  average: number;
  checkIns: number;
  topHabits: TopHabit[];
};

export function getWeekRange(today: string) {
  const start = addDays(today, -weekdayIndex(today));
  return { start, end: addDays(start, 6) };
}

export function getStatsSummary(
  habits: Habit[],
  today: string,
  schedules: HabitSchedule[],
  restPeriods: RestPeriod[],
  completions: Completion[],
): StatsSummary {
  const values = completionValues(completions);
  const { start, end } = getWeekRange(today);
  const last = end > today ? today : end;

  let scheduled = 0;
  let completed = 0;
  for (let date = start; date <= last; date = addDays(date, 1)) {
    const summary = getDaySummary(habits, date, schedules, restPeriods, values, today);
    if (summary.isRestDay) continue;
    scheduled += summary.total;
    completed += summary.completed;
  }

  const habitsById = new Map(habits.map((habit) => [habit.id, habit]));
  const totals = new Map<string, { checkIns: number; minutes: number }>();
  let checkIns = 0;
  for (const item of completions) {
    const habit = habitsById.get(item.habitId);
    if (!habit || habit.deletedAt || !isHabitComplete(habit, item.date, values)) continue;
    checkIns += 1;
    const time = new Date(item.completedAt);
    const minutes = time.getHours() * 60 + time.getMinutes();
    const current = totals.get(item.habitId) ?? { checkIns: 0, minutes: 0 };
    totals.set(item.habitId, { checkIns: current.checkIns + 1, minutes: current.minutes + minutes });
  }

  const topHabits = habits
    .filter((habit) => !habit.deletedAt)
    .map((habit) => {
      const total = totals.get(habit.id) ?? { checkIns: 0, minutes: 0 };
      return {
        habit,
        checkIns: total.checkIns,
        averageMinutes: total.checkIns ? Math.round(total.minutes / total.checkIns) : Infinity,
      };
    })
    .sort((a, b) => a.averageMinutes - b.averageMinutes || b.checkIns - a.checkIns)
    .slice(0, 3);

  return {
    average: scheduled === 0 ? 0 : Math.round((completed / scheduled) * 100),
    checkIns,
    topHabits,
  };
}
