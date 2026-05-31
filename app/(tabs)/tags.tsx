import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { TagCloud } from '@/components/TagCloud';
import { PhotoGrid } from '@/components/PhotoGrid';
import { LoadingState } from '@/components/StateViews';
import { useInfiniteTagPhotos, useTagCounts } from '@/hooks/usePhotos';
import { useAppStore } from '@/store';
import { PhotoMetadata } from '@/types';
import { useTheme } from '@/hooks/useTheme';

export default function TagsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const setNavigationList = useAppStore((s) => s.setNavigationList);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const { data: tagCounts, isLoading: tagsLoading } = useTagCounts();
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
  } = useInfiniteTagPhotos(selectedTag);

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

  const handlePhotoPress = useCallback(
    (photo: PhotoMetadata, allPhotos: PhotoMetadata[]) => {
      setNavigationList(allPhotos.map((p) => p.id));
      router.push(`/photo/${photo.id}`);
    },
    [router, setNavigationList],
  );

  if (tagsLoading) {
    return <LoadingState message="Loading tags..." />;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <TagCloud tags={tags} selectedTag={selectedTag} onSelect={setSelectedTag} />
      {selectedTag ? (
        <PhotoGrid
          photos={photos}
          isLoading={isLoading}
          isError={isError}
          errorMessage={error?.message}
          hasNextPage={hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
          onEndReached={() => fetchNextPage()}
          onRefresh={() => refetch()}
          isRefreshing={isRefetching}
          onPhotoPress={handlePhotoPress}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
