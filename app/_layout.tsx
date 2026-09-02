import 'react-native-gesture-handler';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppProviders } from '@/components/AppProviders';
import { AudioPlayerBar } from '@/components/AudioPlayer';
import { useServerConfig } from '@/store/serverConfig';
import { clearApiBaseUrl, setApiBaseUrl } from '@/services/api';
import { useTheme } from '@/hooks/useTheme';

export { ErrorBoundary } from 'expo-router';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

function RootLayoutNav() {
  const { isDark, colors } = useTheme();
  const { serverUrl, isHydrated, hydrate } = useServerConfig();

  useEffect(() => {
    hydrate().catch((error) => {
      console.warn('Failed to restore the server configuration:', error);
    });
  }, [hydrate]);

  useEffect(() => {
    if (serverUrl) {
      setApiBaseUrl(serverUrl);
    } else if (isHydrated) {
      clearApiBaseUrl();
    }
  }, [isHydrated, serverUrl]);

  useEffect(() => {
    if (isHydrated) {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [isHydrated]);

  if (!isHydrated) return null;

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="setup" options={{ title: 'Connect to Server', headerShown: false }} />
        <Stack.Screen name="wizard" options={{ title: 'Setup Library', headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="photo/[id]"
          options={{ title: 'Photo', presentation: 'modal', headerShown: false }}
        />
      </Stack>
      <AudioPlayerBar />
    </>
  );
}

export default function RootLayout() {
  return (
    <AppProviders>
      <RootLayoutNav />
    </AppProviders>
  );
}
