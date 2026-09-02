import { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SearchBar } from '@/components/SearchBar';
import { PhotoGrid } from '@/components/PhotoGrid';
import { useInfiniteSearch, useTagCounts } from '@/hooks/usePhotos';
import { useAppStore } from '@/store';
import { PhotoMetadata } from '@/types';
import { useTheme } from '@/hooks/useTheme';
import { isFileNameMatch, normalizeSearchText, rankTags } from '@/utils/search';

const SEARCH_DEBOUNCE_MS = 250;

export default function SearchScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const setNavigationList = useAppStore((s) => s.setNavigationList);
  const setAllPhotos = useAppStore((s) => s.setAllPhotos);
  const setCurrentTag = useAppStore((s) => s.setCurrentTag);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedQuery(query.trim()), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timeout);
  }, [query]);

  const { data: tagCounts } = useTagCounts();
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
  } = useInfiniteSearch(debouncedQuery);

  const tagSuggestions = useMemo(() => {
    if (!normalizeSearchText(query)) return [];
    const tags = Object.entries(tagCounts ?? {}).map(([tag, count]) => ({ tag, count }));
    return rankTags(tags, query, 6).map(({ tag }) => tag);
  }, [query, tagCounts]);

  const photos = useMemo(
    () =>
      (data?.pages.flatMap((page) => page.photos) ?? []).filter((photo) =>
        isFileNameMatch(photo.name, debouncedQuery),
      ),
    [data, debouncedQuery],
  );

  const searchIsReady = normalizeSearchText(debouncedQuery).length >= 2;

  // Some server versions search annotations and tags as well as names. Keep
  // paging through those broader results until a filename match is found.
  useEffect(() => {
    if (
      searchIsReady &&
      photos.length === 0 &&
      hasNextPage &&
      !isFetchingNextPage
    ) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage, photos.length, searchIsReady]);

  const handlePhotoPress = useCallback(
    (photo: PhotoMetadata, allPhotos: PhotoMetadata[]) => {
      setNavigationList(allPhotos.map((p) => p.id));
      setAllPhotos(allPhotos);
      router.push(`/photo/${photo.id}`);
    },
    [router, setAllPhotos, setNavigationList],
  );

  const handleQueryChange = useCallback((value: string) => {
    setQuery(value);
    if (normalizeSearchText(value).length < 2) setDebouncedQuery('');
  }, []);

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
        onChangeText={handleQueryChange}
        suggestions={tagSuggestions}
        onSelectSuggestion={handleSelectSuggestion}
      />
      {searchIsReady ? (
        <Text style={[styles.resultCount, { color: colors.textSecondary }]}>
          {photos.length}{hasNextPage ? '+' : ''} filename match{photos.length === 1 && !hasNextPage ? '' : 'es'}
        </Text>
      ) : null}
      <PhotoGrid
        photos={photos}
        isLoading={searchIsReady && (isLoading || (photos.length === 0 && isFetchingNextPage))}
        isError={isError}
        errorMessage={error?.message}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        onEndReached={() => fetchNextPage()}
        onRefresh={() => refetch()}
        isRefreshing={isRefetching}
        emptyTitle={searchIsReady ? 'No filename matches' : 'Search your library'}
        emptyMessage={
          searchIsReady
            ? 'Try a different part of the file name.'
            : 'Enter at least two characters from a file name.'
        }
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
