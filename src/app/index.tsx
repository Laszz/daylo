import { Redirect } from 'expo-router';

import { useSettings } from '@/state/settings';

export default function Index() {
  const { settings, ready } = useSettings();
  if (!ready) return null;
  return <Redirect href={settings.onboardingDone ? '/(tabs)' : '/onboarding'} />;
}
