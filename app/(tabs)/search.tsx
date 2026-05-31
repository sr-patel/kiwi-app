import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SearchBar } from '@/components/SearchBar';
import { PhotoGrid } from '@/components/PhotoGrid';
import { useInfiniteSearch, useSearchCount } from '@/hooks/usePhotos';
import { useAppStore } from '@/store';
import { PhotoMetadata } from '@/types';
import { useTheme } from '@/hooks/useTheme';

export default function SearchScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const setNavigationList = useAppStore((s) => s.setNavigationList);
  const [query, setQuery] = useState('');

  const { data: count } = useSearchCount(query);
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
  } = useInfiniteSearch(query);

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

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SearchBar value={query} onChangeText={setQuery} />
      {query.length >= 2 && count !== undefined ? (
        <Text style={[styles.resultCount, { color: colors.textSecondary }]}>
          {count} result{count === 1 ? '' : 's'}
        </Text>
      ) : null}
      <PhotoGrid
        photos={photos}
        isLoading={isLoading && query.length >= 2}
        isError={isError}
        errorMessage={error?.message}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        onEndReached={() => fetchNextPage()}
        onRefresh={() => refetch()}
        isRefreshing={isRefetching}
        onPhotoPress={handlePhotoPress}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  resultCount: {
    paddingHorizontal: 16,
    paddingBottom: 4,
    fontSize: 13,
  },
});
