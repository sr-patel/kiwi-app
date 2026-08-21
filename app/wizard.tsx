import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Folder, Library } from 'lucide-react-native';
import { BrowseEntry, BrowseResponse } from '@/types';
import { libraryService } from '@/services/libraryService';
import { useTheme } from '@/hooks/useTheme';
import { useAppStore } from '@/store';

export default function WizardScreen() {
  const { colors, accent } = useTheme();
  const router = useRouter();
  const setCurrentLibraryPath = useAppStore((s) => s.setCurrentLibraryPath);
  const [currentPath, setCurrentPath] = useState<string | null>(null);
  const [parentPath, setParentPath] = useState<string | null>(null);
  const [entries, setEntries] = useState<BrowseEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load(path = '') {
    setLoading(true);
    setError(null);
    try {
      const data: BrowseResponse = await libraryService.browseDirectories(path);
      if (data.error) {
        setError(data.error);
      }
      setEntries(data.entries || []);
      setCurrentPath(data.path);
      setParentPath(data.parent);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to browse directories');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load('');
  }, []);

  async function selectLibrary(path: string) {
    setSaving(true);
    setError(null);
    try {
      const validation = await libraryService.validateLibraryPath(path);
      if (!validation.valid) {
        setError(validation.message || 'Invalid library path');
        setSaving(false);
        return;
      }
      await libraryService.updateConfig({ libraryPath: path });
      setCurrentLibraryPath(path);
      router.replace('/(tabs)');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to configure library');
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Select Eagle Library</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Choose your .library folder on the server
        </Text>
      </View>

      {parentPath !== null || currentPath ? (
        <Pressable
          onPress={() => load(parentPath || '')}
          style={styles.breadcrumb}
        >
          <ChevronLeft size={18} color={accent} />
          <Text style={{ color: accent }} numberOfLines={1}>
            {currentPath || 'Root'}
          </Text>
        </Pressable>
      ) : null}

      {loading ? (
        <ActivityIndicator color={accent} style={{ marginTop: 24 }} />
      ) : (
        <FlatList
          style={{ flex: 1 }}
          data={entries}
          keyExtractor={(item) => item.path}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => {
                if (item.isLibrary && item.libraryValid !== false) {
                  selectLibrary(item.path);
                } else {
                  load(item.path);
                }
              }}
              style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              {item.isLibrary ? (
                <Library size={20} color={accent} />
              ) : (
                <Folder size={20} color={colors.textSecondary} />
              )}
              <View style={styles.rowText}>
                <Text style={[styles.rowName, { color: colors.text }]}>{item.name}</Text>
                {item.isLibrary ? (
                  <Text style={[styles.rowHint, { color: accent }]}>Eagle library</Text>
                ) : null}
              </View>
            </Pressable>
          )}
        />
      )}

      {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}
      {saving ? <ActivityIndicator color={accent} style={{ margin: 16 }} /> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 20, gap: 4 },
  title: { fontSize: 24, fontWeight: '700' },
  subtitle: { fontSize: 14 },
  breadcrumb: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  list: { padding: 12, gap: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  rowText: { flex: 1 },
  rowName: { fontSize: 15, fontWeight: '500' },
  rowHint: { fontSize: 12, marginTop: 2 },
  error: { padding: 16, textAlign: 'center' },
});
