import type { AccentName } from '@/theme/accents';

export type HabitType = 'build' | 'quit';
export type TrackingType = 'yesno' | 'count' | 'measure';
export type HabitGoal = 'daily' | 'specific' | 'weekly' | 'monthly' | 'interval';

export type HabitFields = {
  name: string;
  description: string;
  icon: string;
  color: AccentName;
  categories: string[];
  type: HabitType;
  tracking: TrackingType;
  target: number;
  unit: string;
  goal: HabitGoal;
  goalCount: number;
  activeDays: number;
  reminderTime: string | null;
  reminderEnabled: boolean;
};

export type NewHabit = HabitFields & { createdAt: string };

export type Habit = HabitFields & {
  id: string;
  createdAt: string;
  deletedAt: string | null;
};

export type HabitSchedule = {
  habitId: string;
  effectiveFrom: string;
  activeDays: number;
};

export type Completion = {
  habitId: string;
  date: string;
  completedAt: string;
  value: number;
};

export type RestPeriod = {
  effectiveFrom: string;
  weekdays: number;
};

export type SettingsMap = Record<string, string>;

export type DayStatus = 'complete' | 'incomplete' | 'rest' | 'empty';
export type StreakState = 'active' | 'inactive' | 'frozen' | 'neutral';
