import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Server } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { normalizeServerUrl } from '@/utils/formatting';
import { setApiBaseUrl } from '@/services/api';
import { libraryService } from '@/services/libraryService';
import { useServerConfig } from '@/store/serverConfig';

export default function SetupScreen() {
  const { colors, accent } = useTheme();
  const router = useRouter();
  const setServerUrl = useServerConfig((s) => s.setServerUrl);
  const [url, setUrl] = useState('http://192.168.1.100:3001');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConnect() {
    setLoading(true);
    setError(null);
    try {
      const normalized = normalizeServerUrl(url);
      setApiBaseUrl(normalized);
      await libraryService.checkHealth();
      await setServerUrl(normalized);

      const config = await libraryService.getConfig();
      if (config._configured) {
        router.replace('/(tabs)');
      } else {
        router.replace('/wizard');
      }
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Could not connect. Check the URL and that Kiwi is running on your network.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.inner}
      >
        <View style={[styles.iconWrap, { backgroundColor: `${accent}22` }]}>
          <Server size={40} color={accent} />
        </View>
        <Text style={[styles.title, { color: colors.text }]}>Connect to Kiwi</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Enter your Kiwi server address. Use your computer&apos;s local IP (e.g. 192.168.1.x:3001).
        </Text>

        <TextInput
          value={url}
          onChangeText={setUrl}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          placeholder="http://192.168.1.100:3001"
          placeholderTextColor={colors.textSecondary}
          style={[
            styles.input,
            { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        />

        {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}

        <Pressable
          onPress={handleConnect}
          disabled={loading || !url.trim()}
          style={[styles.button, { backgroundColor: accent, opacity: loading ? 0.7 : 1 }]}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Connect</Text>
          )}
        </Pressable>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    gap: 12,
  },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
  },
  error: {
    fontSize: 14,
  },
  button: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
