import { useLocalSearchParams } from 'expo-router';

import { HabitForm } from '@/components/habit-form';

export default function EditHabitScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <HabitForm habitId={id} />;
}
