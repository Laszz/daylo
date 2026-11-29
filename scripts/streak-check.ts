import type { Completion, Habit, HabitSchedule, RestPeriod } from '@/db/types';
import { completionKey, getDaySummary } from '@/domain/day';
import { getStreak } from '@/domain/streak';

function assertEqual(actual: unknown, expected: unknown) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(`Expected ${JSON.stringify(expected)}, received ${JSON.stringify(actual)}`);
  }
}

const habits: Habit[] = [
  {
    id: 'water',
    name: 'Water',
    description: '',
    icon: 'water',
    color: 'blue',
    categories: ['health'],
    type: 'build',
    tracking: 'yesno',
    target: 1,
    unit: '',
    goal: 'daily',
    goalCount: 3,
    activeDays: 127,
    reminderTime: null,
    reminderEnabled: false,
    createdAt: '2026-01-01T00:00:00.000Z',
    deletedAt: null,
  },
  {
    id: 'read',
    name: 'Read',
    description: '',
    icon: 'book-open-variant',
    color: 'purple',
    categories: ['learning'],
    type: 'build',
    tracking: 'yesno',
    target: 1,
    unit: '',
    goal: 'daily',
    goalCount: 3,
    activeDays: 127,
    reminderTime: null,
    reminderEnabled: false,
    createdAt: '2026-01-01T00:00:00.000Z',
    deletedAt: null,
  },
];
const schedules: HabitSchedule[] = [
  { habitId: 'water', effectiveFrom: '2026-01-01', activeDays: 127 },
  { habitId: 'read', effectiveFrom: '2026-01-01', activeDays: 127 },
];
const restPeriods: RestPeriod[] = [{ effectiveFrom: '2026-01-01', weekdays: 64 }];
const completions: Completion[] = ['2026-01-01', '2026-01-02', '2026-01-03', '2026-01-05'].flatMap(
  (date) =>
    habits.map((habit) => ({
      habitId: habit.id,
      date,
      completedAt: `${date}T08:00:00.000Z`,
      value: 1,
    })),
);
const done = new Map(
  completions.map((item) => [completionKey(item.habitId, item.date), item.value]),
);

assertEqual(
  getDaySummary(habits, '2026-01-05', schedules, restPeriods, done, '2026-01-05').status,
  'complete',
);
assertEqual(
  getDaySummary(habits, '2026-01-04', schedules, restPeriods, done, '2026-01-05').status,
  'rest',
);
assertEqual(getStreak(habits, '2026-01-05', schedules, restPeriods, completions), {
  current: 4,
  best: 4,
  state: 'active',
});

console.log('streak checks passed');
