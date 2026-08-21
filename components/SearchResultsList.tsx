import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { useCallback } from 'react';
import { Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { EmptyState, ErrorState, LoadingState } from '@/components/StateViews';
import { PhotoMetadata } from '@/types';
import { libraryService } from '@/services/libraryService';
import { useTheme } from '@/hooks/useTheme';
import { formatFileSize, getFileType } from '@/utils/formatting';

const ROW_HEIGHT = 72;
const THUMB_SIZE = 56;

interface SearchResultsListProps {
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

function SearchResultRow({
  photo,
  onPress,
  borderColor,
}: {
  photo: PhotoMetadata;
  onPress: () => void;
  borderColor: string;
}) {
  const { colors } = useTheme();
  const thumbnailUrl = libraryService.getPhotoThumbnailUrl(photo.id, photo.name);
  const subtitle = [getFileType(photo.ext), formatFileSize(photo.size)].join(' · ');

  return (
    <Pressable
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [
        styles.row,
        { borderBottomColor: borderColor, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <Image
        source={{ uri: thumbnailUrl }}
        style={styles.thumb}
        contentFit="cover"
        transition={150}
      />
      <View style={styles.textBlock}>
        <Text numberOfLines={1} style={[styles.name, { color: colors.text }]}>
          {photo.name}
        </Text>
        <Text numberOfLines={1} style={[styles.subtitle, { color: colors.textSecondary }]}>
          {subtitle}
        </Text>
      </View>
    </Pressable>
  );
}

export function SearchResultsList({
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
}: SearchResultsListProps) {
  const { colors } = useTheme();

  const renderItem = useCallback(
    ({ item }: { item: PhotoMetadata }) => (
      <SearchResultRow
        photo={item}
        borderColor={colors.border}
        onPress={() => onPhotoPress(item, photos)}
      />
    ),
    [colors.border, onPhotoPress, photos],
  );

  if (isLoading && photos.length === 0) {
    return <LoadingState message="Searching..." />;
  }

  if (isError && photos.length === 0) {
    return <ErrorState message={errorMessage || 'Search failed'} onRetry={onRefresh} />;
  }

  if (!isLoading && photos.length === 0) {
    return <EmptyState title="No results" message="Try a different search term." />;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlashList
        data={photos}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) onEndReached?.();
        }}
        onEndReachedThreshold={0.4}
        refreshControl={
          onRefresh ? (
            <RefreshControl refreshing={!!isRefreshing} onRefresh={onRefresh} />
          ) : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    height: ROW_HEIGHT,
    paddingHorizontal: 16,
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: 8,
  },
  textBlock: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 13,
  },
});
