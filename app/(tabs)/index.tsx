import { useCallback, useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FolderTree } from '@/components/FolderTree';
import { PhotoGrid } from '@/components/PhotoGrid';
import { SortBar } from '@/components/SortBar';
import { useInfinitePhotos, useFolderTree } from '@/hooks/usePhotos';
import { useAllPhotos } from '@/hooks/useAllPhotos';
import { useAppStore } from '@/store';
import { PhotoMetadata } from '@/types';
import { useTheme } from '@/hooks/useTheme';
import { sortFieldToApi } from '@/utils/photoGrid';
import { sortPhotosRandom } from '@/utils/randomSort';

export default function BrowseScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, accent } = useTheme();
  const currentFolder = useAppStore((s) => s.currentFolder);
  const setCurrentFolder = useAppStore((s) => s.setCurrentFolder);
  const sortOptions = useAppStore((s) => s.sortOptions);
  const requestPageSize = useAppStore((s) => s.requestPageSize);
  const setNavigationList = useAppStore((s) => s.setNavigationList);
  const setFolderTree = useAppStore((s) => s.setFolderTree);
  const setAllPhotos = useAppStore((s) => s.setAllPhotos);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [randomVisiblePages, setRandomVisiblePages] = useState(1);

  const isRandom = sortOptions.field === 'random';
  const pageSize = requestPageSize || 50;

  const { data: libraryData } = useFolderTree();

  useEffect(() => {
    if (libraryData) {
      setFolderTree(libraryData.folderTree);
      setAllPhotos(libraryData.allPhotos);
    }
  }, [libraryData, setFolderTree, setAllPhotos]);

  useEffect(() => {
    setRandomVisiblePages(1);
  }, [currentFolder, sortOptions.randomSeed, sortOptions.field]);

  const apiField = sortFieldToApi(
    sortOptions.field === 'name' ||
      sortOptions.field === 'size' ||
      sortOptions.field === 'type' ||
      sortOptions.field === 'random'
      ? sortOptions.field
      : 'date',
  );

  const {
    data,
    isLoading: paginatedLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage: paginatedHasNext,
    isFetchingNextPage: paginatedFetchingNext,
    refetch,
    isRefetching,
  } = useInfinitePhotos(currentFolder, {
    field: apiField,
    direction: sortOptions.direction,
    randomSeed: sortOptions.randomSeed,
    enabled: !isRandom,
  });

  const {
    data: allRandomPhotos,
    isLoading: randomLoading,
    refetch: refetchRandom,
    isRefetching: isRandomRefetching,
  } = useAllPhotos(currentFolder, {
    field: 'random',
    direction: sortOptions.direction,
    randomSeed: sortOptions.randomSeed,
  });

  const sortedRandomPhotos = useMemo(() => {
    if (!isRandom || !allRandomPhotos?.length) return [];
    return sortPhotosRandom(
      allRandomPhotos,
      sortOptions.randomSeed ?? Date.now(),
      sortOptions.direction,
    );
  }, [allRandomPhotos, isRandom, sortOptions.randomSeed, sortOptions.direction]);

  const photos = useMemo(() => {
    if (isRandom) {
      return sortedRandomPhotos.slice(0, randomVisiblePages * pageSize);
    }
    return data?.pages.flatMap((page) => page.photos) ?? [];
  }, [isRandom, sortedRandomPhotos, randomVisiblePages, pageSize, data]);

  const isLoading = isRandom ? randomLoading : paginatedLoading;
  const isFetchingNextPage = isRandom ? false : paginatedFetchingNext;
  const hasNextPage = isRandom
    ? photos.length < sortedRandomPhotos.length
    : paginatedHasNext;
  const isRefreshing = isRandom ? isRandomRefetching : isRefetching;

  const handleEndReached = useCallback(() => {
    if (isRandom) {
      if (photos.length < sortedRandomPhotos.length) {
        setRandomVisiblePages((p) => p + 1);
      }
      return;
    }
    fetchNextPage();
  }, [isRandom, photos.length, sortedRandomPhotos.length, fetchNextPage]);

  const handleRefresh = useCallback(() => {
    if (isRandom) {
      setRandomVisiblePages(1);
      refetchRandom();
      return;
    }
    refetch();
  }, [isRandom, refetch, refetchRandom]);

  const handlePhotoPress = useCallback(
    (photo: PhotoMetadata, allPhotos: PhotoMetadata[]) => {
      setNavigationList(allPhotos.map((p) => p.id));
      router.push(`/photo/${photo.id}`);
    },
    [router, setNavigationList],
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SortBar onOpenFolders={() => setDrawerOpen(true)} />

      <PhotoGrid
        photos={photos}
        isLoading={isLoading}
        isError={isError}
        errorMessage={error?.message}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        onEndReached={handleEndReached}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
        onPhotoPress={handlePhotoPress}
      />

      <Modal visible={drawerOpen} animationType="fade" transparent onRequestClose={() => setDrawerOpen(false)}>
        <View style={styles.drawerOverlay}>
          <Pressable style={styles.backdrop} onPress={() => setDrawerOpen(false)} />
          <View style={[styles.drawer, { backgroundColor: colors.surface, paddingTop: insets.top }]}>
            <View style={[styles.drawerHeader, { borderBottomColor: colors.border }]}>
              <Text style={[styles.drawerTitle, { color: colors.text }]}>Folders</Text>
              <Pressable onPress={() => setDrawerOpen(false)}>
                <Text style={{ color: accent, fontWeight: '600' }}>Done</Text>
              </Pressable>
            </View>
            <FolderTree
              folders={libraryData?.folderTree ?? []}
              selectedId={currentFolder}
              onSelect={(id) => {
                setCurrentFolder(id);
                setDrawerOpen(false);
              }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  drawerOverlay: { flex: 1 },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  drawer: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: '85%',
  },
  drawerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  drawerTitle: { fontSize: 18, fontWeight: '600' },
});
