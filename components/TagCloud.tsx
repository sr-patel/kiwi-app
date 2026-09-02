import { FlashList } from '@shopify/flash-list';
import { memo, useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ChevronDown, Search, X } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { normalizeSearchText, rankTags } from '@/utils/search';

export type TagItem = { tag: string; count: number };

interface TagCloudProps {
  tags: TagItem[];
  selectedTag: string | null;
  onSelect: (tag: string | null) => void;
  maxHeight: number;
  compact?: boolean;
  onExpand?: () => void;
}

const TagChip = memo(function TagChip({
  tag,
  count,
  isSelected,
  compact,
  onPress,
}: {
  tag: string;
  count: number;
  isSelected: boolean;
  compact?: boolean;
  onPress: () => void;
}) {
  const { colors, accent } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={[
        compact ? styles.chipCompact : styles.chip,
        {
          backgroundColor: isSelected ? accent : colors.surface,
          borderColor: isSelected ? accent : colors.border,
        },
      ]}
    >
      <Text
        style={[
          compact ? styles.tagCompact : styles.tag,
          { color: isSelected ? '#fff' : colors.text },
        ]}
      >
        {tag}
      </Text>
      {!compact ? (
        <Text style={[styles.count, { color: isSelected ? '#ffffffcc' : colors.textSecondary }]}>
          {count}
        </Text>
      ) : (
        <Text style={[styles.countCompact, { color: isSelected ? '#ffffffcc' : colors.textSecondary }]}>
          {count}
        </Text>
      )}
    </Pressable>
  );
});

function CompactTagBar({
  tags,
  selectedTag,
  onSelect,
  onExpand,
}: {
  tags: TagItem[];
  selectedTag: string | null;
  onSelect: (tag: string | null) => void;
  onExpand?: () => void;
}) {
  const { colors } = useTheme();
  const compactTags = useMemo(() => {
    const selected = tags.find(({ tag }) => tag === selectedTag);
    const rest = tags.filter(({ tag }) => tag !== selectedTag).slice(0, selected ? 39 : 40);
    return selected ? [selected, ...rest] : rest;
  }, [selectedTag, tags]);

  return (
    <View style={styles.compactBar}>
      {onExpand ? (
        <Pressable onPress={onExpand} hitSlop={8} style={styles.expandBtn}>
          <ChevronDown size={18} color={colors.textSecondary} />
        </Pressable>
      ) : null}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.compactScroll}
        keyboardShouldPersistTaps="handled"
      >
        {compactTags.map(({ tag, count }) => (
          <TagChip
            key={tag}
            tag={tag}
            count={count}
            isSelected={selectedTag === tag}
            compact
            onPress={() => onSelect(selectedTag === tag ? null : tag)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

function TagList({
  tags,
  selectedTag,
  onSelect,
  maxHeight,
}: {
  tags: TagItem[];
  selectedTag: string | null;
  onSelect: (tag: string | null) => void;
  maxHeight: number;
}) {
  const { colors, accent } = useTheme();
  const [filter, setFilter] = useState('');

  const filtered = useMemo(() => {
    return rankTags(tags, filter);
  }, [tags, filter]);

  const hasFilter = normalizeSearchText(filter).length > 0;

  const renderItem = useCallback(
    ({ item }: { item: TagItem }) => (
      <TagChip
        tag={item.tag}
        count={item.count}
        isSelected={selectedTag === item.tag}
        onPress={() => onSelect(selectedTag === item.tag ? null : item.tag)}
      />
    ),
    [onSelect, selectedTag],
  );

  return (
    <View style={{ maxHeight }}>
      <View
        style={[
          styles.filterInput,
          { borderColor: colors.border, backgroundColor: colors.surface },
        ]}
      >
        <Search size={17} color={colors.textSecondary} />
        <TextInput
          value={filter}
          onChangeText={setFilter}
          placeholder={`Search ${tags.length} tags...`}
          placeholderTextColor={colors.textSecondary}
          style={[styles.filterTextInput, { color: colors.text }]}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          selectionColor={accent}
        />
        {filter ? (
          <Pressable
            accessibilityLabel="Clear tag search"
            hitSlop={10}
            onPress={() => setFilter('')}
          >
            <X size={17} color={colors.textSecondary} />
          </Pressable>
        ) : null}
      </View>
      {hasFilter ? (
        <Text style={[styles.matchCount, { color: colors.textSecondary }]}>
          {filtered.length} matching tag{filtered.length === 1 ? '' : 's'}
        </Text>
      ) : null}
      <FlashList
        data={filtered}
        keyExtractor={(item) => item.tag}
        renderItem={renderItem}
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No matching tags</Text>
        }
      />
    </View>
  );
}

export const TagCloud = memo(function TagCloud({
  tags,
  selectedTag,
  onSelect,
  maxHeight,
  compact,
  onExpand,
}: TagCloudProps) {
  if (compact) {
    return (
      <CompactTagBar
        tags={tags}
        selectedTag={selectedTag}
        onSelect={onSelect}
        onExpand={onExpand}
      />
    );
  }

  return (
    <TagList
      tags={tags}
      selectedTag={selectedTag}
      onSelect={onSelect}
      maxHeight={maxHeight}
    />
  );
});

const styles = StyleSheet.create({
  filterInput: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 12,
    marginTop: 8,
    marginBottom: 4,
    paddingHorizontal: 12,
    minHeight: 44,
    borderRadius: 10,
    borderWidth: 1,
  },
  filterTextInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 8,
    paddingHorizontal: 0,
  },
  matchCount: {
    fontSize: 12,
    marginHorizontal: 16,
    marginBottom: 2,
  },
  emptyText: {
    padding: 24,
    textAlign: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginHorizontal: 12,
    marginVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    minHeight: 44,
  },
  chipCompact: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    marginRight: 6,
  },
  tag: {
    fontSize: 15,
    fontWeight: '500',
    flex: 1,
  },
  tagCompact: {
    fontSize: 12,
    fontWeight: '500',
  },
  count: {
    fontSize: 13,
  },
  countCompact: {
    fontSize: 10,
    marginLeft: 5,
  },
  compactBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  expandBtn: {
    paddingLeft: 12,
    paddingRight: 4,
  },
  compactScroll: {
    paddingRight: 12,
    alignItems: 'center',
  },
});
