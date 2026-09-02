import { FlashList } from '@shopify/flash-list';
import { useCallback, useMemo, useState } from 'react';
import {
  LayoutChangeEvent,
  RefreshControl,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { FileCard } from '@/components/FileCard';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateViews';
import { PhotoMetadata } from '@/types';
import { useAppStore } from '@/store';
import { useTheme } from '@/hooks/useTheme';
import {
  GRID_GAP,
  GRID_PADDING,
  getColumnWidth,
  getGridItemHeight,
  getResolvedColumnCount,
} from '@/utils/photoGrid';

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
  emptyTitle?: string;
  emptyMessage?: string;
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
  emptyTitle = 'No photos',
  emptyMessage = 'This folder or tag has no items yet.',
  onPhotoPress,
}: PhotoGridProps) {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const { colors } = useTheme();
  const masonryColumns = useAppStore((s) => s.masonryColumns);
  const [containerWidth, setContainerWidth] = useState(0);
  const availableWidth = containerWidth || windowWidth;
  const resolvedColumns = getResolvedColumnCount(availableWidth, masonryColumns);
  const columnWidth = getColumnWidth(availableWidth, resolvedColumns);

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

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const nextWidth = Math.round(event.nativeEvent.layout.width);
    setContainerWidth((currentWidth) => (currentWidth === nextWidth ? currentWidth : nextWidth));
  }, []);

  if (isLoading && photos.length === 0) {
    return <LoadingState message="Loading photos..." />;
  }

  if (isError && photos.length === 0) {
    return <ErrorState message={errorMessage || 'Failed to load photos'} onRetry={onRefresh} />;
  }

  if (!isLoading && photos.length === 0) {
    return <EmptyState title={emptyTitle} message={emptyMessage} />;
  }

  return (
    <View
      onLayout={handleLayout}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <FlashList
        data={data}
        masonry
        optimizeItemArrangement
        numColumns={resolvedColumns}
        key={resolvedColumns}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        overrideItemLayout={overrideItemLayout}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) onEndReached?.();
        }}
        onEndReachedThreshold={0.5}
        drawDistance={Math.max(800, windowHeight * 1.5)}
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
