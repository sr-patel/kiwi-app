import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { useServerConfig } from '@/store/serverConfig';
import { setApiBaseUrl } from '@/services/api';
import { libraryService } from '@/services/libraryService';
import { LoadingState } from '@/components/StateViews';
import { useAppStore } from '@/store';

export default function IndexRedirect() {
  const { serverUrl, isHydrated, hydrate } = useServerConfig();
  const defaultLandingPage = useAppStore((s) => s.defaultLandingPage);
  const [ready, setReady] = useState(false);
  const [needsWizard, setNeedsWizard] = useState(false);

  useEffect(() => {
    hydrate().finally(() => setReady(true));
  }, [hydrate]);

  useEffect(() => {
    if (!serverUrl || !ready) return;
    setApiBaseUrl(serverUrl);
    libraryService
      .getConfig()
      .then((config) => setNeedsWizard(!config._configured))
      .catch(() => setNeedsWizard(false));
  }, [serverUrl, ready]);

  if (!ready || !isHydrated) {
    return <LoadingState message="Starting Kiwi..." />;
  }

  if (!serverUrl) {
    return <Redirect href="/setup" />;
  }

  if (needsWizard) {
    return <Redirect href="/wizard" />;
  }

  if (defaultLandingPage === 'dashboard') {
    return <Redirect href="/(tabs)/dashboard" />;
  }

  return <Redirect href="/(tabs)" />;
}
