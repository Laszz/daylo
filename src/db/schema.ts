export const MIGRATIONS: string[] = [
  `
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS habits (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    icon TEXT NOT NULL,
    color TEXT NOT NULL,
    category TEXT NOT NULL,
    active_days INTEGER NOT NULL,
    reminder_time TEXT,
    reminder_enabled INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    deleted_at TEXT
  );

  CREATE TABLE IF NOT EXISTS habit_schedules (
    habit_id TEXT NOT NULL,
    effective_from TEXT NOT NULL,
    active_days INTEGER NOT NULL,
    PRIMARY KEY (habit_id, effective_from),
    FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS completions (
    habit_id TEXT NOT NULL,
    date TEXT NOT NULL,
    completed_at TEXT NOT NULL,
    PRIMARY KEY (habit_id, date),
    FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS rest_day_periods (
    effective_from TEXT PRIMARY KEY NOT NULL,
    weekdays INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS milestones (
    milestone INTEGER PRIMARY KEY NOT NULL,
    achieved_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_completions_date ON completions(date);
  CREATE INDEX IF NOT EXISTS idx_schedules_habit ON habit_schedules(habit_id, effective_from);

  PRAGMA user_version = 1;
  `,
  `
  ALTER TABLE habits ADD COLUMN type TEXT NOT NULL DEFAULT 'build';
  ALTER TABLE habits ADD COLUMN tracking TEXT NOT NULL DEFAULT 'yesno';
  ALTER TABLE habits ADD COLUMN target REAL NOT NULL DEFAULT 1;
  ALTER TABLE habits ADD COLUMN unit TEXT NOT NULL DEFAULT '';
  ALTER TABLE habits ADD COLUMN goal TEXT NOT NULL DEFAULT 'specific';
  ALTER TABLE habits ADD COLUMN goal_count INTEGER NOT NULL DEFAULT 0;
  ALTER TABLE habits ADD COLUMN categories TEXT NOT NULL DEFAULT '[]';

  UPDATE habits SET goal = CASE WHEN active_days = 127 THEN 'daily' ELSE 'specific' END;
  UPDATE habits SET categories = '["' || category || '"]';

  ALTER TABLE completions ADD COLUMN value REAL NOT NULL DEFAULT 1;

  PRAGMA user_version = 2;
  `,
];
