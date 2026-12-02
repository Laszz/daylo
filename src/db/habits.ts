import type { SQLiteDatabase } from 'expo-sqlite';

import type { AccentName } from '@/theme/accents';

import type {
  Habit,
  HabitFields,
  HabitGoal,
  HabitSchedule,
  HabitType,
  NewHabit,
  TrackingType,
} from './types';

export const HABIT_LIMIT = 20;

type HabitRow = {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  category: string;
  categories: string;
  type: string;
  tracking: string;
  target: number;
  unit: string;
  goal: string;
  goal_count: number;
  active_days: number;
  reminder_time: string | null;
  reminder_enabled: number;
  created_at: string;
  deleted_at: string | null;
};

type ScheduleRow = {
  habit_id: string;
  effective_from: string;
  active_days: number;
};

function parseCategories(raw: string, fallback: string) {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every((item) => typeof item === 'string')) {
      return parsed as string[];
    }
  } catch {
    return fallback ? [fallback] : [];
  }
  return fallback ? [fallback] : [];
}

function toHabit(row: HabitRow): Habit {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    icon: row.icon,
    color: row.color as AccentName,
    categories: parseCategories(row.categories, row.category),
    type: row.type as HabitType,
    tracking: row.tracking as TrackingType,
    target: row.target,
    unit: row.unit,
    goal: row.goal as HabitGoal,
    goalCount: row.goal_count,
    activeDays: row.active_days,
    reminderTime: row.reminder_time,
    reminderEnabled: row.reminder_enabled === 1,
    createdAt: row.created_at,
    deletedAt: row.deleted_at,
  };
}

function makeId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export async function listHabits(db: SQLiteDatabase, includeDeleted = false) {
  const rows = await db.getAllAsync<HabitRow>(
    `SELECT * FROM habits ${includeDeleted ? '' : 'WHERE deleted_at IS NULL'} ORDER BY created_at, rowid`,
  );
  return rows.map(toHabit);
}

export async function getHabit(db: SQLiteDatabase, id: string) {
  const row = await db.getFirstAsync<HabitRow>('SELECT * FROM habits WHERE id = ?', id);
  return row ? toHabit(row) : null;
}

export async function countActiveHabits(db: SQLiteDatabase) {
  const row = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM habits WHERE deleted_at IS NULL',
  );
  return row?.count ?? 0;
}

export async function createHabit(db: SQLiteDatabase, input: NewHabit) {
  if ((await countActiveHabits(db)) >= HABIT_LIMIT) {
    throw new Error('HABIT_LIMIT');
  }
  const id = makeId();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO habits
       (id, name, description, icon, color, category, categories, type, tracking, target, unit,
        goal, goal_count, active_days, reminder_time, reminder_enabled, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      input.name,
      input.description,
      input.icon,
      input.color,
      input.categories[0] ?? 'other',
      JSON.stringify(input.categories),
      input.type,
      input.tracking,
      input.target,
      input.unit,
      input.goal,
      input.goalCount,
      input.activeDays,
      input.reminderTime,
      input.reminderEnabled ? 1 : 0,
      input.createdAt,
    );
    await db.runAsync(
      'INSERT INTO habit_schedules (habit_id, effective_from, active_days) VALUES (?, ?, ?)',
      id,
      input.createdAt,
      input.activeDays,
    );
  });
  return id;
}

export async function updateHabit(
  db: SQLiteDatabase,
  id: string,
  input: HabitFields,
  today: string,
) {
  const existing = await getHabit(db, id);
  if (!existing) throw new Error('HABIT_NOT_FOUND');
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `UPDATE habits SET name = ?, description = ?, icon = ?, color = ?, category = ?,
       categories = ?, type = ?, tracking = ?, target = ?, unit = ?, goal = ?, goal_count = ?,
       active_days = ?, reminder_time = ?, reminder_enabled = ? WHERE id = ?`,
      input.name,
      input.description,
      input.icon,
      input.color,
      input.categories[0] ?? 'other',
      JSON.stringify(input.categories),
      input.type,
      input.tracking,
      input.target,
      input.unit,
      input.goal,
      input.goalCount,
      input.activeDays,
      input.reminderTime,
      input.reminderEnabled ? 1 : 0,
      id,
    );
    if (existing.activeDays !== input.activeDays) {
      await db.runAsync(
        `INSERT INTO habit_schedules (habit_id, effective_from, active_days) VALUES (?, ?, ?)
         ON CONFLICT(habit_id, effective_from) DO UPDATE SET active_days = excluded.active_days`,
        id,
        today,
        input.activeDays,
      );
    }
  });
}

export async function softDeleteHabit(db: SQLiteDatabase, id: string, today: string) {
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'UPDATE habits SET deleted_at = ? WHERE id = ? AND deleted_at IS NULL',
      today,
      id,
    );
    await db.runAsync('DELETE FROM completions WHERE habit_id = ?', id);
  });
}

export async function listSchedules(db: SQLiteDatabase): Promise<HabitSchedule[]> {
  const rows = await db.getAllAsync<ScheduleRow>(
    'SELECT * FROM habit_schedules ORDER BY habit_id, effective_from',
  );
  return rows.map((row) => ({
    habitId: row.habit_id,
    effectiveFrom: row.effective_from,
    activeDays: row.active_days,
  }));
}

export async function listReminderHabits(db: SQLiteDatabase) {
  return (await listHabits(db)).filter(
    (habit) => habit.reminderEnabled && Boolean(habit.reminderTime),
  );
}
