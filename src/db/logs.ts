import type { SQLiteDatabase } from 'expo-sqlite';

import type { Completion } from './types';

type CompletionRow = {
  habit_id: string;
  date: string;
  completed_at: string;
  value: number;
};

export async function listCompletions(db: SQLiteDatabase): Promise<Completion[]> {
  const rows = await db.getAllAsync<CompletionRow>(
    'SELECT * FROM completions ORDER BY date, habit_id',
  );
  return rows.map((row) => ({
    habitId: row.habit_id,
    date: row.date,
    completedAt: row.completed_at,
    value: row.value,
  }));
}

export async function getCompletionsForDate(db: SQLiteDatabase, date: string) {
  const rows = await db.getAllAsync<{ habit_id: string }>(
    'SELECT habit_id FROM completions WHERE date = ?',
    date,
  );
  return new Set(rows.map((row) => row.habit_id));
}

export async function setCompletion(
  db: SQLiteDatabase,
  habitId: string,
  date: string,
  completed: boolean,
  completedAt: string,
) {
  if (completed) {
    await db.runAsync(
      `INSERT INTO completions (habit_id, date, completed_at, value) VALUES (?, ?, ?, 1)
       ON CONFLICT(habit_id, date) DO UPDATE SET completed_at = excluded.completed_at, value = 1`,
      habitId,
      date,
      completedAt,
    );
  } else {
    await db.runAsync('DELETE FROM completions WHERE habit_id = ? AND date = ?', habitId, date);
  }
}

export async function setCompletionValue(
  db: SQLiteDatabase,
  habitId: string,
  date: string,
  value: number,
  completedAt: string,
) {
  if (value > 0) {
    await db.runAsync(
      `INSERT INTO completions (habit_id, date, completed_at, value) VALUES (?, ?, ?, ?)
       ON CONFLICT(habit_id, date) DO UPDATE SET completed_at = excluded.completed_at, value = excluded.value`,
      habitId,
      date,
      completedAt,
      value,
    );
  } else {
    await db.runAsync('DELETE FROM completions WHERE habit_id = ? AND date = ?', habitId, date);
  }
}

export async function countCompletionsBetween(
  db: SQLiteDatabase,
  start: string,
  end: string,
) {
  const row = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM completions WHERE date BETWEEN ? AND ?',
    start,
    end,
  );
  return row?.count ?? 0;
}
