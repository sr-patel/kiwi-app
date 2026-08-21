import { Redirect } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerConfig } from '@/store/serverConfig';
import { clearApiBaseUrl, setApiBaseUrl } from '@/services/api';
import { libraryService } from '@/services/libraryService';
import { ErrorState, LoadingState } from '@/components/StateViews';

export default function IndexRedirect() {
  const queryClient = useQueryClient();
  const { serverUrl, isHydrated, clearServerUrl } = useServerConfig();
  const {
    data: config,
    error,
    isPending,
    refetch,
  } = useQuery({
    queryKey: ['config', serverUrl],
    queryFn: () => {
      setApiBaseUrl(serverUrl!);
      return libraryService.getConfig();
    },
    enabled: isHydrated && !!serverUrl,
    retry: 1,
  });

  if (!isHydrated) {
    return <LoadingState message="Starting Kiwi..." />;
  }

  if (!serverUrl) {
    return <Redirect href="/setup" />;
  }

  if (isPending) {
    return <LoadingState message="Connecting to Kiwi..." />;
  }

  if (error) {
    return (
      <ErrorState
        message={error.message}
        onRetry={() => refetch()}
        secondaryAction={{
          label: 'Change server',
          onPress: () => {
            clearServerUrl().then(() => {
              clearApiBaseUrl();
              queryClient.clear();
            });
          },
        }}
      />
    );
  }

  if (!config?._configured) {
    return <Redirect href="/wizard" />;
  }

  return <Redirect href="/(tabs)" />;
}
