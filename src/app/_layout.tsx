import { BalooThambi2_600SemiBold, BalooThambi2_700Bold, BalooThambi2_800ExtraBold } from '@expo-google-fonts/baloo-thambi-2';
import { HindMadurai_400Regular, HindMadurai_500Medium, HindMadurai_600SemiBold, HindMadurai_700Bold } from '@expo-google-fonts/hind-madurai';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { StoreProvider } from '@/data/store';
import { C } from '@/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [loaded] = useFonts({
    BalooThambi2_600SemiBold,
    BalooThambi2_700Bold,
    BalooThambi2_800ExtraBold,
    HindMadurai_400Regular,
    HindMadurai_500Medium,
    HindMadurai_600SemiBold,
    HindMadurai_700Bold,
    ...MaterialCommunityIcons.font,
  });

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync().catch(() => {});
  }, [loaded]);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: C.green }} />;

  const app = (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: C.bg } }}>
      <Stack.Screen name="index" options={{ animation: 'fade' }} />
      <Stack.Screen name="farmer" options={{ animation: 'fade' }} />
      <Stack.Screen name="centre" options={{ animation: 'fade' }} />
    </Stack>
  );

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StoreProvider>
          <StatusBar style="dark" />
          {Platform.OS === 'web' ? (
            // On a desktop browser, show the app in a phone-sized column.
            <View style={{ flex: 1, backgroundColor: C.greenDeep, alignItems: 'center' }}>
              <View style={{ flex: 1, width: '100%', maxWidth: 440, overflow: 'hidden', backgroundColor: C.bg }}>{app}</View>
            </View>
          ) : (
            app
          )}
        </StoreProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
