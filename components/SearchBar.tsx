import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Search, Tags, X } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  suggestions?: string[];
  onSelectSuggestion?: (suggestion: string) => void;
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search photos...',
  suggestions = [],
  onSelectSuggestion,
}: SearchBarProps) {
  const { colors, accent } = useTheme();
  const showSuggestions = suggestions.length > 0 && value.length > 0;

  return (
    <View style={styles.wrapper}>
      <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Search size={18} color={colors.textSecondary} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textSecondary}
          style={[styles.input, { color: colors.text }]}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          selectionColor={accent}
        />
        {value ? (
          <Pressable
            accessibilityLabel="Clear search"
            hitSlop={10}
            onPress={() => onChangeText('')}
            style={styles.clearButton}
          >
            <X size={17} color={colors.textSecondary} />
          </Pressable>
        ) : null}
      </View>
      {showSuggestions ? (
        <View style={[styles.suggestions, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <ScrollView keyboardShouldPersistTaps="handled" nestedScrollEnabled>
            {suggestions.map((tag, index) => (
              <Pressable
                key={tag}
                onPress={() => onSelectSuggestion?.(tag)}
                style={({ pressed }) => [
                  styles.suggestionRow,
                  {
                    backgroundColor: pressed ? colors.surfaceSecondary : 'transparent',
                    borderBottomColor: colors.border,
                    borderBottomWidth: index < suggestions.length - 1 ? StyleSheet.hairlineWidth : 0,
                  },
                ]}
              >
                <Tags size={16} color={colors.textSecondary} />
                <Text style={[styles.suggestionText, { color: colors.text }]}>{tag}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    zIndex: 10,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 12,
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  input: {
    flex: 1,
    fontSize: 16,
    padding: 0,
  },
  clearButton: {
    padding: 2,
  },
  suggestions: {
    marginHorizontal: 12,
    marginTop: 4,
    borderRadius: 12,
    borderWidth: 1,
    maxHeight: 240,
    overflow: 'hidden',
  },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  suggestionText: {
    fontSize: 16,
    flex: 1,
  },
});
