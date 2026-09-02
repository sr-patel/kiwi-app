import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FolderTree } from '@/components/FolderTree';
import { PhotoGrid } from '@/components/PhotoGrid';
import { SortBar } from '@/components/SortBar';
import { useInfinitePhotos, useFolderTree } from '@/hooks/usePhotos';
import { useAppStore } from '@/store';
import { PhotoMetadata } from '@/types';
import { useTheme } from '@/hooks/useTheme';
import { sortFieldToApi } from '@/utils/photoGrid';

export default function BrowseScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, accent } = useTheme();
  const currentFolder = useAppStore((s) => s.currentFolder);
  const setCurrentFolder = useAppStore((s) => s.setCurrentFolder);
  const sortOptions = useAppStore((s) => s.sortOptions);
  const setNavigationList = useAppStore((s) => s.setNavigationList);
  const setAllPhotos = useAppStore((s) => s.setAllPhotos);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const {
    data: libraryData,
    isLoading: foldersLoading,
    isError: foldersError,
    refetch: refetchFolders,
  } = useFolderTree();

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
    enabled: true,
  });

  const photos = useMemo(
    () => data?.pages.flatMap((page) => page.photos) ?? [],
    [data],
  );

  const handleEndReached = useCallback(() => {
    fetchNextPage();
  }, [fetchNextPage]);

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  const handlePhotoPress = useCallback(
    (photo: PhotoMetadata, allPhotos: PhotoMetadata[]) => {
      setNavigationList(allPhotos.map((p) => p.id));
      setAllPhotos(allPhotos);
      router.push(`/photo/${photo.id}`);
    },
    [router, setAllPhotos, setNavigationList],
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SortBar onOpenFolders={() => setDrawerOpen(true)} />

      <PhotoGrid
        photos={photos}
        isLoading={paginatedLoading}
        isError={isError}
        errorMessage={error?.message}
        hasNextPage={paginatedHasNext}
        isFetchingNextPage={paginatedFetchingNext}
        onEndReached={handleEndReached}
        onRefresh={handleRefresh}
        isRefreshing={isRefetching}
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
            {foldersLoading ? (
              <ActivityIndicator color={accent} style={styles.drawerState} />
            ) : foldersError ? (
              <Pressable onPress={() => refetchFolders()} style={styles.drawerState}>
                <Text style={{ color: colors.error }}>Failed to load folders. Tap to retry.</Text>
              </Pressable>
            ) : (
              <FolderTree
                folders={libraryData?.folderTree ?? []}
                selectedId={currentFolder}
                onSelect={(id) => {
                  setCurrentFolder(id);
                  setDrawerOpen(false);
                }}
              />
            )}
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
    maxWidth: 420,
  },
  drawerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  drawerTitle: { fontSize: 18, fontWeight: '600' },
  drawerState: {
    padding: 24,
    alignItems: 'center',
  },
});
