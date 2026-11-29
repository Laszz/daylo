export type MilestoneKind = 'first' | 'early' | 'weekly' | 'monthly' | 'yearly';

export function milestoneAt(streak: number): number | null {
  if (streak === 1 || streak === 3 || streak === 7) return streak;
  if (streak >= 14 && streak <= 28 && streak % 7 === 0) return streak;
  if (streak >= 30 && streak % 30 === 0) return streak;
  if (streak >= 365 && streak % 365 === 0) return streak;
  return null;
}

export function milestoneKind(value: number): MilestoneKind {
  if (value === 1) return 'first';
  if (value === 3 || value === 7) return 'early';
  if (value >= 365) return 'yearly';
  if (value >= 30) return 'monthly';
  return 'weekly';
}

export function nextMilestone(streak: number) {
  const targets = [1, 3, 7, 14, 21, 28, 30, 60, 90, 365];
  return targets.find((target) => target > streak) ?? streak + 1;
}
