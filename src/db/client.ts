import type { SQLiteDatabase } from 'expo-sqlite';

import { MIGRATIONS } from './schema';

export async function migrate(db: SQLiteDatabase) {
  await db.execAsync('PRAGMA foreign_keys = ON;');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;
  for (let i = current; i < MIGRATIONS.length; i += 1) {
    await db.execAsync(MIGRATIONS[i]);
  }
}
