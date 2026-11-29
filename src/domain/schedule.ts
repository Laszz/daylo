import type { Habit, HabitSchedule, RestPeriod } from '@/db/types';

import { diffDays, weekdayBit } from './date';

export function restDaysOn(date: string, periods: RestPeriod[]) {
  let mask = 0;
  for (const period of periods) {
    if (period.effectiveFrom <= date) mask = period.weekdays;
  }
  return mask;
}

export function isRestDay(date: string, periods: RestPeriod[]) {
  return (restDaysOn(date, periods) & weekdayBit(date)) !== 0;
}

export function activeDaysOn(
  habit: Habit,
  date: string,
  schedules: HabitSchedule[],
) {
  let mask = habit.activeDays;
  for (const schedule of schedules) {
    if (schedule.habitId === habit.id && schedule.effectiveFrom <= date) {
      mask = schedule.activeDays;
    }
  }
  return mask;
}

export function isHabitScheduledOn(
  habit: Habit,
  date: string,
  schedules: HabitSchedule[],
) {
  if (date < habit.createdAt.slice(0, 10)) return false;
  if (habit.deletedAt && date >= habit.deletedAt.slice(0, 10)) return false;
  if (habit.goal === 'weekly' || habit.goal === 'monthly') return false;
  if (habit.goal === 'interval') {
    const days = diffDays(habit.createdAt.slice(0, 10), date);
    return days % Math.max(1, habit.goalCount) === 0;
  }
  return (activeDaysOn(habit, date, schedules) & weekdayBit(date)) !== 0;
}
