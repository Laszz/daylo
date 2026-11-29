import type { SQLiteDatabase } from 'expo-sqlite';

export async function listMilestones(db: SQLiteDatabase) {
  const rows = await db.getAllAsync<{ milestone: number }>(
    'SELECT milestone FROM milestones ORDER BY milestone',
  );
  return rows.map((row) => row.milestone);
}

export async function markMilestone(db: SQLiteDatabase, milestone: number, today: string) {
  await db.runAsync(
    'INSERT OR IGNORE INTO milestones (milestone, achieved_at) VALUES (?, ?)',
    milestone,
    today,
  );
}
