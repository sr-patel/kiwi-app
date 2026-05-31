import { useState } from 'react';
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
import { Moon, Sun } from 'lucide-react-native';
import { SettingsCard, SettingsToggle } from '@/components/SettingsCard';
import { ACCENT_OPTIONS } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useAppStore } from '@/store';
import { useServerConfig } from '@/store/serverConfig';

type SettingsTab = 'general' | 'appearance' | 'view' | 'server';

const TABS: { id: SettingsTab; label: string }[] = [
  { id: 'general', label: 'General' },
  { id: 'appearance', label: 'Appearance' },
  { id: 'view', label: 'View' },
  { id: 'server', label: 'Server' },
];

export default function SettingsScreen() {
  const router = useRouter();
  const { colors, accent } = useTheme();
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');
  const clearServerUrl = useServerConfig((s) => s.clearServerUrl);

  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const accentColor = useAppStore((s) => s.accentColor);
  const setAccentColor = useAppStore((s) => s.setAccentColor);
  const useFolderThumbnails = useAppStore((s) => s.useFolderThumbnails);
  const setUseFolderThumbnails = useAppStore((s) => s.setUseFolderThumbnails);
  const enableColorIntegration = useAppStore((s) => s.enableColorIntegration);
  const setEnableColorIntegration = useAppStore((s) => s.setEnableColorIntegration);
  const enablePodcastMode = useAppStore((s) => s.enablePodcastMode);
  const setEnablePodcastMode = useAppStore((s) => s.setEnablePodcastMode);
  const requestPageSize = useAppStore((s) => s.requestPageSize);
  const setRequestPageSize = useAppStore((s) => s.setRequestPageSize);
  const infoBoxSize = useAppStore((s) => s.infoBoxSize);
  const setInfoBoxSize = useAppStore((s) => s.setInfoBoxSize);
  const autoplayGifsInGrid = useAppStore((s) => s.autoplayGifsInGrid);
  const setAutoplayGifsInGrid = useAppStore((s) => s.setAutoplayGifsInGrid);
  const transitionEffect = useAppStore((s) => s.transitionEffect);
  const setTransitionEffect = useAppStore((s) => s.setTransitionEffect);
  const defaultLandingPage = useAppStore((s) => s.defaultLandingPage);
  const setDefaultLandingPage = useAppStore((s) => s.setDefaultLandingPage);
  const hideControlsWithInfoBox = useAppStore((s) => s.hideControlsWithInfoBox);
  const setHideControlsWithInfoBox = useAppStore((s) => s.setHideControlsWithInfoBox);
  const currentView = useAppStore((s) => s.currentView);
  const setCurrentView = useAppStore((s) => s.setCurrentView);
  const serverUrl = useServerConfig((s) => s.serverUrl);

  async function handleDisconnect() {
    Alert.alert('Disconnect server?', 'You will need to enter the server URL again.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Disconnect',
        style: 'destructive',
        onPress: async () => {
          await clearServerUrl();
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
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabs}>
        {TABS.map((tab) => (
          <Pressable
            key={tab.id}
            onPress={() => setActiveTab(tab.id)}
            style={[
              styles.tab,
              {
                backgroundColor: activeTab === tab.id ? colors.surface : 'transparent',
                borderColor: colors.border,
              },
            ]}
          >
            <Text
              style={{
                color: activeTab === tab.id ? accent : colors.textSecondary,
                fontWeight: activeTab === tab.id ? '600' : '400',
              }}
            >
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {activeTab === 'general' && (
        <>
          <SettingsCard title="Default page">
            <SettingsToggle
              label="Start on Dashboard"
              description="Open dashboard instead of browse on launch"
              checked={defaultLandingPage !== 'all'}
              onChange={(v) => setDefaultLandingPage(v ? 'dashboard' : 'all')}
            />
          </SettingsCard>
          <SettingsCard title="Items per request" description="Photos loaded per page">
            <TextInput
              keyboardType="number-pad"
              value={String(requestPageSize)}
              onChangeText={(v) => setRequestPageSize(parseInt(v || '50', 10))}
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
          <SettingsCard title="Audio">
            <SettingsToggle
              label="Podcast mode"
              description="Remember playback position for audio files"
              checked={!!enablePodcastMode}
              onChange={setEnablePodcastMode}
            />
          </SettingsCard>
        </>
      )}

      {activeTab === 'appearance' && (
        <>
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
        </>
      )}

      {activeTab === 'view' && (
        <>
          <SettingsCard title="Grid thumbnail size">
            <View style={styles.row}>
              {(['small', 'medium', 'large'] as const).map((size) => (
                <Pressable
                  key={size}
                  onPress={() => setCurrentView({ ...currentView, thumbnailSize: size })}
                  style={[
                    styles.optionBtn,
                    {
                      borderColor: currentView.thumbnailSize === size ? accent : colors.border,
                      backgroundColor: colors.surfaceSecondary,
                    },
                  ]}
                >
                  <Text style={{ color: colors.text, textTransform: 'capitalize' }}>{size}</Text>
                </Pressable>
              ))}
            </View>
          </SettingsCard>
          <SettingsCard title="Detail view">
            <SettingsToggle
              label="Autoplay GIFs in grid"
              checked={!!autoplayGifsInGrid}
              onChange={setAutoplayGifsInGrid}
            />
            <SettingsToggle
              label="Hide controls with info box"
              checked={!!hideControlsWithInfoBox}
              onChange={setHideControlsWithInfoBox}
            />
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Info box size: {infoBoxSize}%
            </Text>
            <TextInput
              keyboardType="number-pad"
              value={String(infoBoxSize)}
              onChangeText={(v) => setInfoBoxSize(parseInt(v || '100', 10))}
              style={[styles.numberInput, { color: colors.text, borderColor: colors.border }]}
            />
            <View style={styles.row}>
              {(['none', 'slide', 'fade', 'zoom'] as const).map((effect) => (
                <Pressable
                  key={effect}
                  onPress={() => setTransitionEffect(effect)}
                  style={[
                    styles.optionBtn,
                    {
                      borderColor: transitionEffect === effect ? accent : colors.border,
                      backgroundColor: colors.surfaceSecondary,
                    },
                  ]}
                >
                  <Text style={{ color: colors.text, textTransform: 'capitalize' }}>{effect}</Text>
                </Pressable>
              ))}
            </View>
          </SettingsCard>
        </>
      )}

      {activeTab === 'server' && (
        <>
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
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  tabs: { marginBottom: 16, maxHeight: 44 },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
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
  label: { fontSize: 13, marginTop: 8, marginBottom: 4 },
  disconnectBtn: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
  },
});
