import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ChevronDown, ChevronRight, Folder } from 'lucide-react-native';
import { FolderNode } from '@/types';
import { useTheme } from '@/hooks/useTheme';

interface FolderTreeProps {
  folders: FolderNode[];
  selectedId: string | null;
  onSelect: (folderId: string | null) => void;
  counts?: Record<string, number>;
}

function FolderItem({
  node,
  selectedId,
  onSelect,
  counts,
  depth = 0,
}: {
  node: FolderNode;
  selectedId: string | null;
  onSelect: (folderId: string | null) => void;
  counts?: Record<string, number>;
  depth?: number;
}) {
  const [expanded, setExpanded] = useState(depth < 1);
  const { colors, accent } = useTheme();
  const isSelected = selectedId === node.id;
  const count = counts?.[node.id] ?? node.photoCount;
  const hasChildren = node.children.length > 0;

  return (
    <View>
      <View
        style={[
          styles.row,
          {
            paddingLeft: 12 + depth * 16,
            backgroundColor: isSelected ? `${accent}22` : 'transparent',
          },
        ]}
      >
        {hasChildren ? (
          <Pressable onPress={() => setExpanded(!expanded)} hitSlop={8} style={styles.chevron}>
            {expanded ? (
              <ChevronDown size={16} color={colors.textSecondary} />
            ) : (
              <ChevronRight size={16} color={colors.textSecondary} />
            )}
          </Pressable>
        ) : (
          <View style={styles.spacer} />
        )}
        <Pressable onPress={() => onSelect(node.id)} style={styles.rowBody}>
          <Folder size={16} color={isSelected ? accent : colors.textSecondary} />
          <Text
            numberOfLines={1}
            style={[styles.name, { color: isSelected ? accent : colors.text, flex: 1 }]}
          >
            {node.name}
          </Text>
          <Text style={[styles.count, { color: colors.textSecondary }]}>{count}</Text>
        </Pressable>
      </View>
      {expanded &&
        node.children.map((child) => (
          <FolderItem
            key={child.id}
            node={child}
            selectedId={selectedId}
            onSelect={onSelect}
            counts={counts}
            depth={depth + 1}
          />
        ))}
    </View>
  );
}

export function FolderTree({ folders, selectedId, onSelect, counts }: FolderTreeProps) {
  const { colors, accent } = useTheme();

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.surface }]}>
      <Pressable
        onPress={() => onSelect(null)}
        style={[
          styles.row,
          {
            backgroundColor: selectedId === null ? `${accent}22` : 'transparent',
          },
        ]}
      >
        <View style={styles.spacer} />
        <View style={styles.rowBody}>
          <Folder size={16} color={selectedId === null ? accent : colors.text} />
          <Text
            style={[
              styles.name,
              { color: selectedId === null ? accent : colors.text, flex: 1 },
            ]}
          >
            All Photos
          </Text>
        </View>
      </Pressable>
      {folders.map((folder) => (
        <FolderItem
          key={folder.id}
          node={folder}
          selectedId={selectedId}
          onSelect={onSelect}
          counts={counts}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingRight: 12,
  },
  chevron: {
    width: 16,
    marginRight: 8,
  },
  rowBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    fontSize: 14,
    fontWeight: '500',
  },
  count: {
    fontSize: 12,
  },
  spacer: {
    width: 16,
    marginRight: 8,
  },
});
