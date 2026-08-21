import { FlashList } from '@shopify/flash-list';
import { useCallback, useMemo } from 'react';
import { RefreshControl, StyleSheet, View, useWindowDimensions } from 'react-native';
import { FileCard } from '@/components/FileCard';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateViews';
import { PhotoMetadata } from '@/types';
import { useAppStore } from '@/store';
import { useTheme } from '@/hooks/useTheme';
import { GRID_GAP, GRID_PADDING, getColumnWidth, getGridItemHeight } from '@/utils/photoGrid';

interface PhotoGridProps {
  photos: PhotoMetadata[];
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  isFetchingNextPage?: boolean;
  hasNextPage?: boolean;
  onEndReached?: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  onPhotoPress: (photo: PhotoMetadata, allPhotos: PhotoMetadata[]) => void;
}

export function PhotoGrid({
  photos,
  isLoading,
  isError,
  errorMessage,
  isFetchingNextPage,
  hasNextPage,
  onEndReached,
  onRefresh,
  isRefreshing,
  onPhotoPress,
}: PhotoGridProps) {
  const { width } = useWindowDimensions();
  const { colors } = useTheme();
  const masonryColumns = useAppStore((s) => s.masonryColumns);
  const columnWidth = getColumnWidth(width, masonryColumns);

  const data = useMemo(() => photos, [photos]);

  const renderItem = useCallback(
    ({ item }: { item: PhotoMetadata }) => (
      <View style={styles.itemWrap}>
        <FileCard
          photo={item}
          columnWidth={columnWidth}
          onPress={(photo) => onPhotoPress(photo, data)}
        />
      </View>
    ),
    [columnWidth, data, onPhotoPress],
  );

  const overrideItemLayout = useCallback(
    (layout: { span?: number; size?: number }, item: PhotoMetadata) => {
      layout.size = getGridItemHeight(item, columnWidth);
    },
    [columnWidth],
  );

  if (isLoading && photos.length === 0) {
    return <LoadingState message="Loading photos..." />;
  }

  if (isError && photos.length === 0) {
    return <ErrorState message={errorMessage || 'Failed to load photos'} onRetry={onRefresh} />;
  }

  if (!isLoading && photos.length === 0) {
    return <EmptyState title="No photos" message="This folder or tag has no items yet." />;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlashList
        data={data}
        masonry
        optimizeItemArrangement
        numColumns={masonryColumns}
        key={masonryColumns}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        overrideItemLayout={overrideItemLayout}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) onEndReached?.();
        }}
        onEndReachedThreshold={0.5}
        refreshControl={
          onRefresh ? (
            <RefreshControl refreshing={!!isRefreshing} onRefresh={onRefresh} />
          ) : undefined
        }
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: GRID_PADDING,
  },
  itemWrap: {
    paddingHorizontal: GRID_GAP / 2,
    paddingBottom: GRID_GAP,
  },
});
