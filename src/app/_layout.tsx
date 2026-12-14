import '@/global.css';

import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';

import { queryClient } from '@/api/query-client';
import { palette, typography } from '@/constants/tokens';
import { restoreSession, useSession } from '@/data/session';
import { persistor, store } from '@/store/store';

SplashScreen.preventAutoHideAsync();

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: palette.brand,
    background: palette.bg,
    card: palette.surface,
    text: palette.text,
    border: palette.border,
  },
};

export default function RootLayout() {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        {/* Wait for the stored token to be read before restoring the session. */}
        <PersistGate loading={null} persistor={persistor}>
          <RootNavigator />
        </PersistGate>
      </QueryClientProvider>
    </Provider>
  );
}

function RootNavigator() {
  // On failure the app still renders; text falls back to the system sans.
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });
  const session = useSession();
  const ready = (fontsLoaded || fontError != null) && session.status !== 'loading';

  useEffect(() => {
    void restoreSession();
  }, []);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  const signedIn = session.status === 'signedIn';

  return (
    <ThemeProvider value={navigationTheme}>
      <Stack
        screenOptions={{
          headerTintColor: palette.brand,
          headerTitleStyle: typography.cardTitle,
          headerBackButtonDisplayMode: 'minimal',
          headerShadowVisible: false,
          headerStyle: { backgroundColor: palette.bg },
          contentStyle: { backgroundColor: palette.bg },
        }}>
        <Stack.Protected guard={signedIn && session.canOperate}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="job/[id]" options={{ title: 'Delivery' }} />
          <Stack.Screen name="wallet" options={{ title: 'Wallet' }} />
        </Stack.Protected>
        <Stack.Protected guard={signedIn && !session.canOperate}>
          <Stack.Screen name="hold" options={{ title: 'Your account' }} />
        </Stack.Protected>
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen name="signup" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
    </ThemeProvider>
  );
}
