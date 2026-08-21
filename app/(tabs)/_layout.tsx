import { useEffect } from 'react';
import { View } from 'react-native';
import { Tabs } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FolderOpen, Search, Settings, Tags } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { libraryService } from '@/services/libraryService';

const TAG_CACHE_MS = 30 * 60 * 1000;

export default function TabLayout() {
  const { colors, accent } = useTheme();
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    queryClient.prefetchQuery({
      queryKey: ['tagCounts'],
      queryFn: () => libraryService.getTagCounts(),
      staleTime: TAG_CACHE_MS,
    });
  }, [queryClient]);

  return (
    <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: colors.background }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: accent,
          tabBarInactiveTintColor: colors.textSecondary,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
          },
          sceneStyle: { backgroundColor: colors.background },
        }}
      >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Browse',
          tabBarIcon: ({ color, size }) => <FolderOpen color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          title: 'Search',
          tabBarIcon: ({ color, size }) => <Search color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="tags"
        options={{
          title: 'Tags',
          tabBarIcon: ({ color, size }) => <Tags color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, size }) => <Settings color={color} size={size} />,
        }}
      />
    </Tabs>
    </View>
  );
}
