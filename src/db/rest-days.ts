import type { SQLiteDatabase } from 'expo-sqlite';

import type { RestPeriod } from './types';

export const REST_DAY_LIMIT = 4;

export function countDays(mask: number) {
  let count = 0;
  for (let i = 0; i < 7; i += 1) {
    if (mask & (1 << i)) count += 1;
  }
  return count;
}

export async function listRestPeriods(db: SQLiteDatabase): Promise<RestPeriod[]> {
  const rows = await db.getAllAsync<{ effective_from: string; weekdays: number }>(
    'SELECT * FROM rest_day_periods ORDER BY effective_from',
  );
  return rows.map((row) => ({ effectiveFrom: row.effective_from, weekdays: row.weekdays }));
}

export async function saveRestDays(
  db: SQLiteDatabase,
  weekdays: number,
  today: string,
) {
  if (countDays(weekdays) > REST_DAY_LIMIT) {
    throw new Error('REST_DAY_LIMIT');
  }
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO rest_day_periods (effective_from, weekdays) VALUES (?, ?)
       ON CONFLICT(effective_from) DO UPDATE SET weekdays = excluded.weekdays`,
      today,
      weekdays,
    );
    await db.runAsync(
      `INSERT INTO settings (key, value) VALUES ('restDays', ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      String(weekdays),
    );
  });
}
