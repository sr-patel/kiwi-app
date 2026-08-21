import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ArrowDown, ArrowUp, PanelLeft, Shuffle } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { useAppStore } from '@/store';
import { SORT_FIELD_OPTIONS, SortFieldOption } from '@/utils/photoGrid';

interface SortBarProps {
  onOpenFolders?: () => void;
}

export function SortBar({ onOpenFolders }: SortBarProps) {
  const { colors, accent } = useTheme();
  const sortOptions = useAppStore((s) => s.sortOptions);
  const setSortOptions = useAppStore((s) => s.setSortOptions);
  const shuffleRandomOrder = useAppStore((s) => s.shuffleRandomOrder);

  const isRandom = sortOptions.field === 'random';

  function selectField(field: SortFieldOption) {
    if (field === 'random') {
      setSortOptions({ field: 'random', direction: 'desc', randomSeed: Date.now() });
      return;
    }
    setSortOptions({
      field,
      direction: sortOptions.field === field ? sortOptions.direction : 'desc',
      randomSeed: undefined,
    });
  }

  function toggleDirection() {
    if (isRandom) return;
    setSortOptions({
      ...sortOptions,
      direction: sortOptions.direction === 'asc' ? 'desc' : 'asc',
    });
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
      {onOpenFolders ? (
        <Pressable onPress={onOpenFolders} style={styles.folderBtn} hitSlop={8}>
          <PanelLeft size={20} color={accent} />
        </Pressable>
      ) : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {SORT_FIELD_OPTIONS.map(({ label, value }) => {
          const selected = sortOptions.field === value;
          return (
            <Pressable
              key={value}
              onPress={() => selectField(value)}
              style={[
                styles.chip,
                {
                  backgroundColor: selected ? accent : colors.surfaceSecondary,
                  borderColor: selected ? accent : colors.border,
                },
              ]}
            >
              <Text style={{ color: selected ? '#fff' : colors.text, fontSize: 13 }}>{label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
      {!isRandom ? (
        <Pressable onPress={toggleDirection} style={styles.iconBtn} hitSlop={8}>
          {sortOptions.direction === 'asc' ? (
            <ArrowUp size={18} color={accent} />
          ) : (
            <ArrowDown size={18} color={accent} />
          )}
        </Pressable>
      ) : (
        <Pressable onPress={shuffleRandomOrder} style={styles.iconBtn} hitSlop={8}>
          <Shuffle size={18} color={accent} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    gap: 8,
  },
  chips: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  folderBtn: {
    padding: 4,
  },
  iconBtn: {
    marginLeft: 'auto',
    padding: 4,
  },
});
