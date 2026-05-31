import { FlashList } from '@shopify/flash-list';
import { useCallback, useMemo } from 'react';
import { RefreshControl, StyleSheet, View, useWindowDimensions } from 'react-native';
import { FileCard } from '@/components/FileCard';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateViews';
import { PhotoMetadata } from '@/types';
import { useAppStore } from '@/store';
import { THUMBNAIL_SIZES } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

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
  const thumbnailSize = useAppStore((s) => s.currentView.thumbnailSize);
  const itemSize = THUMBNAIL_SIZES[thumbnailSize];
  const numColumns = Math.max(2, Math.floor(width / (itemSize + 4)));

  const data = useMemo(() => photos, [photos]);

  const renderItem = useCallback(
    ({ item }: { item: PhotoMetadata }) => (
      <FileCard
        photo={item}
        size={(width - numColumns * 4) / numColumns}
        onPress={(photo) => onPhotoPress(photo, data)}
      />
    ),
    [width, numColumns, data, onPhotoPress],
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
        numColumns={numColumns}
        key={numColumns}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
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
    padding: 4,
  },
});
