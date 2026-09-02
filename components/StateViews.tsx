import { View, Text, StyleSheet, ActivityIndicator, Pressable } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

export function LoadingState({ message = 'Loading...' }: { message?: string }) {
  const { colors, accent } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ActivityIndicator size="large" color={accent} />
      <Text style={[styles.text, { color: colors.textSecondary }]}>{message}</Text>
    </View>
  );
}

export function EmptyState({
  title,
  message,
}: {
  title: string;
  message?: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {message ? (
        <Text style={[styles.text, { color: colors.textSecondary }]}>{message}</Text>
      ) : null}
    </View>
  );
}

export function ErrorState({
  message,
  onRetry,
  secondaryAction,
}: {
  message: string;
  onRetry?: () => void;
  secondaryAction?: { label: string; onPress: () => void };
}) {
  const { colors, accent } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.error }]}>Something went wrong</Text>
      <Text style={[styles.text, { color: colors.textSecondary }]}>{message}</Text>
      {onRetry ? (
        <Pressable onPress={onRetry} hitSlop={8}>
          <Text style={[styles.retry, { color: accent }]}>Tap to retry</Text>
        </Pressable>
      ) : null}
      {secondaryAction ? (
        <Pressable onPress={secondaryAction.onPress} hitSlop={8}>
          <Text style={[styles.secondaryAction, { color: colors.textSecondary }]}>
            {secondaryAction.label}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  text: {
    fontSize: 14,
    textAlign: 'center',
  },
  retry: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: 8,
  },
  secondaryAction: {
    fontSize: 14,
    fontWeight: '500',
  },
});
