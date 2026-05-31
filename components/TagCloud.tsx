import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

interface TagCloudProps {
  tags: Array<{ tag: string; count: number }>;
  selectedTag: string | null;
  onSelect: (tag: string | null) => void;
}

export function TagCloud({ tags, selectedTag, onSelect }: TagCloudProps) {
  const { colors, accent } = useTheme();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {tags.map(({ tag, count }) => {
        const isSelected = selectedTag === tag;
        return (
          <Pressable
            key={tag}
            onPress={() => onSelect(isSelected ? null : tag)}
            style={[
              styles.chip,
              {
                backgroundColor: isSelected ? accent : colors.surface,
                borderColor: isSelected ? accent : colors.border,
              },
            ]}
          >
            <Text style={[styles.tag, { color: isSelected ? '#fff' : colors.text }]}>{tag}</Text>
            <Text style={[styles.count, { color: isSelected ? '#ffffffcc' : colors.textSecondary }]}>
              {count}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    padding: 12,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  tag: {
    fontSize: 14,
    fontWeight: '500',
  },
  count: {
    fontSize: 12,
  },
});
