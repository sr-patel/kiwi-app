import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SearchBar } from '@/components/SearchBar';
import { SearchResultsList } from '@/components/SearchResultsList';
import { useInfiniteSearch, useSearchCount, useTags } from '@/hooks/usePhotos';
import { useAppStore } from '@/store';
import { PhotoMetadata } from '@/types';
import { useTheme } from '@/hooks/useTheme';

export default function SearchScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const setNavigationList = useAppStore((s) => s.setNavigationList);
  const setAllPhotos = useAppStore((s) => s.setAllPhotos);
  const setCurrentTag = useAppStore((s) => s.setCurrentTag);
  const [query, setQuery] = useState('');

  const { data: allTags = [] } = useTags();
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

  const tagSuggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return allTags.filter((tag) => tag.toLowerCase().includes(q)).slice(0, 8);
  }, [allTags, query]);

  const photos = useMemo(
    () => data?.pages.flatMap((page) => page.photos) ?? [],
    [data],
  );

  const handlePhotoPress = useCallback(
    (photo: PhotoMetadata, allPhotos: PhotoMetadata[]) => {
      setNavigationList(allPhotos.map((p) => p.id));
      setAllPhotos(allPhotos);
      router.push(`/photo/${photo.id}`);
    },
    [router, setAllPhotos, setNavigationList],
  );

  const handleSelectSuggestion = useCallback(
    (tag: string) => {
      setQuery('');
      setCurrentTag(tag);
      router.push('/(tabs)/tags');
    },
    [router, setCurrentTag],
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SearchBar
        value={query}
        onChangeText={setQuery}
        suggestions={tagSuggestions}
        onSelectSuggestion={handleSelectSuggestion}
      />
      {query.length >= 2 && count !== undefined ? (
        <Text style={[styles.resultCount, { color: colors.textSecondary }]}>
          {count} result{count === 1 ? '' : 's'}
        </Text>
      ) : null}
      <SearchResultsList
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
