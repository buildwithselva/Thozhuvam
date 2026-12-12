import { Stack } from 'expo-router';

import { C } from '@/theme';

export default function CentreLayout() {
  return <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: C.bg } }} />;
}
