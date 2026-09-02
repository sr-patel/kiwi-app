import { memo, useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { TagCloud } from '@/components/TagCloud';
import { PhotoGrid } from '@/components/PhotoGrid';
import { useInfiniteTagPhotos, useTagCounts } from '@/hooks/usePhotos';
import { useAppStore } from '@/store';
import { PhotoMetadata } from '@/types';
import { useTheme } from '@/hooks/useTheme';

const COMPACT_TAG_HEIGHT = 112;

const TagSection = memo(function TagSection({
  tags,
  selectedTag,
  onSelect,
  tagSectionHeight,
  tagsFetching,
  tagsError,
  hasTagCounts,
  onRetryTags,
  expanded,
  onExpand,
}: {
  tags: Array<{ tag: string; count: number }>;
  selectedTag: string | null;
  onSelect: (tag: string | null) => void;
  tagSectionHeight: number;
  tagsFetching: boolean;
  tagsError: boolean;
  hasTagCounts: boolean;
  onRetryTags: () => void;
  expanded: boolean;
  onExpand: () => void;
}) {
  const { accent, colors } = useTheme();
  const compact = !!selectedTag && !expanded;

  if (tagsFetching && !hasTagCounts) {
    return (
      <View style={[styles.tagSection, { height: tagSectionHeight }]}>
        <View style={styles.tagLoading}>
          <ActivityIndicator color={accent} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.tagSection, { height: compact ? COMPACT_TAG_HEIGHT : tagSectionHeight }]}>
      <TagCloud
        tags={tags}
        selectedTag={selectedTag}
        onSelect={onSelect}
        maxHeight={compact ? COMPACT_TAG_HEIGHT : tagSectionHeight}
        compact={compact}
        onExpand={compact ? onExpand : undefined}
      />
      {tagsError && !tags.length ? (
        <Pressable onPress={onRetryTags} style={styles.tagError}>
          <Text style={{ color: colors.error, fontSize: 13 }}>
            Failed to load tags. Tap to retry.
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
});

const TagPhotoSection = memo(function TagPhotoSection({
  photos,
  isLoading,
  isError,
  errorMessage,
  hasNextPage,
  isFetchingNextPage,
  onEndReached,
  onRefresh,
  isRefreshing,
  onPhotoPress,
}: {
  photos: PhotoMetadata[];
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  onEndReached: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  onPhotoPress: (photo: PhotoMetadata, allPhotos: PhotoMetadata[]) => void;
}) {
  return (
    <View style={styles.gridSection}>
      <PhotoGrid
        photos={photos}
        isLoading={isLoading}
        isError={isError}
        errorMessage={errorMessage}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        onEndReached={onEndReached}
        onRefresh={onRefresh}
        isRefreshing={isRefreshing}
        onPhotoPress={onPhotoPress}
      />
    </View>
  );
});

export default function TagsScreen() {
  const router = useRouter();
  const { height } = useWindowDimensions();
  const { colors } = useTheme();
  const setNavigationList = useAppStore((s) => s.setNavigationList);
  const setAllPhotos = useAppStore((s) => s.setAllPhotos);
  const currentTag = useAppStore((s) => s.currentTag);
  const setCurrentTag = useAppStore((s) => s.setCurrentTag);
  const [tagPickerExpanded, setTagPickerExpanded] = useState(false);

  const fullTagSectionHeight = Math.round(
    Math.max(150, Math.min(360, height * 0.38)),
  );

  const {
    data: tagCounts,
    isFetching: tagsFetching,
    isError: tagsError,
    refetch: refetchTags,
  } = useTagCounts();

  const {
    data,
    isLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isRefetching,
  } = useInfiniteTagPhotos(currentTag);

  const tags = useMemo(
    () =>
      Object.entries(tagCounts ?? {})
        .map(([tag, count]) => ({ tag, count }))
        .sort((a, b) => b.count - a.count),
    [tagCounts],
  );

  const photos = useMemo(
    () => data?.pages.flatMap((page) => page.photos) ?? [],
    [data],
  );

  const handleSelectTag = useCallback(
    (tag: string | null) => {
      setCurrentTag(tag);
      if (!tag) setTagPickerExpanded(false);
    },
    [setCurrentTag],
  );

  const handlePhotoPress = useCallback(
    (photo: PhotoMetadata, allPhotos: PhotoMetadata[]) => {
      setNavigationList(allPhotos.map((p) => p.id));
      setAllPhotos(allPhotos);
      router.push(`/photo/${photo.id}`);
    },
    [router, setAllPhotos, setNavigationList],
  );

  const handleEndReached = useCallback(() => {
    fetchNextPage();
  }, [fetchNextPage]);

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  const handleRetryTags = useCallback(() => {
    refetchTags();
  }, [refetchTags]);

  const handleExpandTagPicker = useCallback(() => {
    setTagPickerExpanded(true);
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <TagSection
        tags={tags}
        selectedTag={currentTag}
        onSelect={handleSelectTag}
        tagSectionHeight={fullTagSectionHeight}
        tagsFetching={tagsFetching}
        tagsError={tagsError}
        hasTagCounts={!!tagCounts}
        onRetryTags={handleRetryTags}
        expanded={tagPickerExpanded}
        onExpand={handleExpandTagPicker}
      />
      {currentTag ? (
        <TagPhotoSection
          photos={photos}
          isLoading={isLoading}
          isError={isError}
          errorMessage={error?.message}
          hasNextPage={hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
          onEndReached={handleEndReached}
          onRefresh={handleRefresh}
          isRefreshing={isRefetching}
          onPhotoPress={handlePhotoPress}
        />
      ) : (
        <View style={styles.hintSection}>
          <Text style={[styles.hint, { color: colors.textSecondary }]}>
            Select a tag to browse photos
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tagSection: {
    flexShrink: 0,
  },
  tagLoading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagError: {
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
  gridSection: {
    flex: 1,
    minHeight: 0,
  },
  hintSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  hint: {
    fontSize: 15,
    textAlign: 'center',
  },
});
