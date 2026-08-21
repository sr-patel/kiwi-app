import 'react-native-gesture-handler';
import '../global.css';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AppProviders } from '@/components/AppProviders';
import { AudioPlayerBar } from '@/components/AudioPlayer';
import { LoadingState } from '@/components/StateViews';
import { useServerConfig } from '@/store/serverConfig';
import { setApiBaseUrl } from '@/services/api';
import { useTheme } from '@/hooks/useTheme';

export { ErrorBoundary } from 'expo-router';

SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  const { isDark, colors } = useTheme();
  const { serverUrl, isHydrated, hydrate } = useServerConfig();
  const [bootChecked, setBootChecked] = useState(false);

  useEffect(() => {
    hydrate().finally(() => setBootChecked(true));
  }, [hydrate]);

  useEffect(() => {
    if (serverUrl) {
      setApiBaseUrl(serverUrl);
    }
  }, [serverUrl]);

  if (!bootChecked || !isHydrated) {
    return <LoadingState message="Loading Kiwi..." />;
  }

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
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  useEffect(() => {
    if (error) console.warn('Font failed to load, using system fonts:', error);
  }, [error]);

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;

  return (
    <AppProviders>
      <RootLayoutNav />
    </AppProviders>
  );
}
