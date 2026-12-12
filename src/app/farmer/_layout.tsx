import { Stack } from 'expo-router';

import { C } from '@/theme';

export default function FarmerLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: C.bg } }}>
      <Stack.Screen name="feed" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
    </Stack>
  );
}
