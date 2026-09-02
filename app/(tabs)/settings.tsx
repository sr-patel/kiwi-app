import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react-native';
import { SettingsCard, SettingsToggle } from '@/components/SettingsCard';
import { ACCENT_OPTIONS } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useAppStore } from '@/store';
import { useServerConfig } from '@/store/serverConfig';

function SectionTitle({ children, color }: { children: string; color: string }) {
  return (
    <Text style={[styles.sectionTitle, { color }]}>{children}</Text>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { colors, accent } = useTheme();
  const clearServerUrl = useServerConfig((s) => s.clearServerUrl);

  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const accentColor = useAppStore((s) => s.accentColor);
  const setAccentColor = useAppStore((s) => s.setAccentColor);
  const useFolderThumbnails = useAppStore((s) => s.useFolderThumbnails);
  const setUseFolderThumbnails = useAppStore((s) => s.setUseFolderThumbnails);
  const enableColorIntegration = useAppStore((s) => s.enableColorIntegration);
  const setEnableColorIntegration = useAppStore((s) => s.setEnableColorIntegration);
  const requestPageSize = useAppStore((s) => s.requestPageSize);
  const setRequestPageSize = useAppStore((s) => s.setRequestPageSize);
  const masonryColumns = useAppStore((s) => s.masonryColumns);
  const setMasonryColumns = useAppStore((s) => s.setMasonryColumns);
  const serverUrl = useServerConfig((s) => s.serverUrl);
  const [pageSizeInput, setPageSizeInput] = useState(String(requestPageSize));

  useEffect(() => {
    setPageSizeInput(String(requestPageSize));
  }, [requestPageSize]);

  function commitPageSize() {
    const parsedSize = Number(pageSizeInput);
    const nextSize = pageSizeInput && Number.isFinite(parsedSize)
      ? Math.min(500, Math.max(10, Math.round(parsedSize)))
      : requestPageSize;
    setRequestPageSize(nextSize);
    setPageSizeInput(String(nextSize));
  }

  async function handleDisconnect() {
    Alert.alert('Disconnect server?', 'You will need to enter the server URL again.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Disconnect',
        style: 'destructive',
        onPress: async () => {
          await clearServerUrl();
          queryClient.clear();
          router.replace('/setup');
        },
      },
    ]);
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <SectionTitle color={colors.textSecondary}>General</SectionTitle>
      <SettingsCard title="Items per request" description="Photos loaded per page">
        <TextInput
          keyboardType="number-pad"
          value={pageSizeInput}
          onChangeText={(value) => setPageSizeInput(value.replace(/\D/g, ''))}
          onBlur={commitPageSize}
          onSubmitEditing={commitPageSize}
          style={[styles.numberInput, { color: colors.text, borderColor: colors.border }]}
        />
      </SettingsCard>
      <SettingsCard title="Folders">
        <SettingsToggle
          label="Folder thumbnails"
          checked={!!useFolderThumbnails}
          onChange={setUseFolderThumbnails}
        />
      </SettingsCard>

      <SectionTitle color={colors.textSecondary}>Appearance</SectionTitle>
      <SettingsCard title="Theme">
        <Pressable
          onPress={toggleTheme}
          style={[styles.themeBtn, { borderColor: colors.border, backgroundColor: colors.surfaceSecondary }]}
        >
          {theme === 'dark' ? <Sun size={18} color={colors.text} /> : <Moon size={18} color={colors.text} />}
          <Text style={{ color: colors.text }}>
            Switch to {theme === 'dark' ? 'light' : 'dark'} mode
          </Text>
        </Pressable>
      </SettingsCard>
      <SettingsCard title="Accent color">
        <View style={styles.accentGrid}>
          {ACCENT_OPTIONS.map(({ name, value }) => (
            <Pressable
              key={value}
              onPress={() => setAccentColor(value)}
              style={[
                styles.accentChip,
                {
                  borderColor: accentColor === value ? accent : colors.border,
                  backgroundColor: colors.surfaceSecondary,
                },
              ]}
            >
              <Text style={{ color: colors.text, fontSize: 12 }}>{name}</Text>
            </Pressable>
          ))}
        </View>
      </SettingsCard>
      <SettingsCard title="Color integration">
        <SettingsToggle
          label="Use accent colors in UI"
          checked={enableColorIntegration ?? true}
          onChange={setEnableColorIntegration}
        />
      </SettingsCard>

      <SectionTitle color={colors.textSecondary}>View</SectionTitle>
      <SettingsCard
        title="Grid columns"
        description="Auto adapts to phones, tablets, landscape mode, and split-screen widths"
      >
        <View style={styles.row}>
          {(['auto', 1, 2, 3, 4, 5, 6] as const).map((count) => (
            <Pressable
              key={count}
              onPress={() => setMasonryColumns(count)}
              style={[
                styles.optionBtn,
                {
                  borderColor: masonryColumns === count ? accent : colors.border,
                  backgroundColor: colors.surfaceSecondary,
                },
              ]}
            >
              <Text style={{ color: colors.text }}>
                {count === 'auto' ? 'Auto' : count}
              </Text>
            </Pressable>
          ))}
        </View>
      </SettingsCard>

      <SectionTitle color={colors.textSecondary}>Server</SectionTitle>
      <SettingsCard title="Connected server">
        <Text style={{ color: colors.textSecondary, marginBottom: 12 }}>{serverUrl}</Text>
        <Pressable onPress={handleDisconnect} style={[styles.disconnectBtn, { borderColor: colors.error }]}>
          <Text style={{ color: colors.error, fontWeight: '600' }}>Disconnect</Text>
        </Pressable>
      </SettingsCard>
      <SettingsCard title="Library setup">
        <Pressable
          onPress={() => router.push('/wizard')}
          style={[styles.themeBtn, { borderColor: colors.border, backgroundColor: colors.surfaceSecondary }]}
        >
          <Text style={{ color: accent, fontWeight: '600' }}>Re-run setup wizard</Text>
        </Pressable>
      </SettingsCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    padding: 16,
    paddingBottom: 32,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 8,
    marginBottom: 12,
  },
  numberInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    width: 100,
  },
  themeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  accentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  accentChip: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  disconnectBtn: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
  },
});
