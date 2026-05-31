import { useCallback, useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { FolderTree } from '@/components/FolderTree';
import { PhotoGrid } from '@/components/PhotoGrid';
import { useInfinitePhotos, useFolderTree } from '@/hooks/usePhotos';
import { useAppStore } from '@/store';
import { PhotoMetadata } from '@/types';
import { useTheme } from '@/hooks/useTheme';
import { PanelLeft } from 'lucide-react-native';

export default function BrowseScreen() {
  const router = useRouter();
  const { colors, accent } = useTheme();
  const currentFolder = useAppStore((s) => s.currentFolder);
  const setCurrentFolder = useAppStore((s) => s.setCurrentFolder);
  const sortOptions = useAppStore((s) => s.sortOptions);
  const setNavigationList = useAppStore((s) => s.setNavigationList);
  const setFolderTree = useAppStore((s) => s.setFolderTree);
  const setAllPhotos = useAppStore((s) => s.setAllPhotos);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const { data: libraryData } = useFolderTree();

  useEffect(() => {
    if (libraryData) {
      setFolderTree(libraryData.folderTree);
      setAllPhotos(libraryData.allPhotos);
    }
  }, [libraryData, setFolderTree, setAllPhotos]);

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
  } = useInfinitePhotos(currentFolder, {
    field: sortOptions.field === 'date' ? 'mtime' : sortOptions.field,
    direction: sortOptions.direction,
    randomSeed: sortOptions.randomSeed,
  });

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
      <View style={[styles.toolbar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => setDrawerOpen(true)} style={styles.menuBtn}>
          <PanelLeft size={22} color={accent} />
        </Pressable>
        <Text style={[styles.toolbarTitle, { color: colors.text }]}>
          {currentFolder ? 'Folder' : 'All Photos'}
        </Text>
        <Text style={[styles.count, { color: colors.textSecondary }]}>
          {data?.pages[0]?.total ?? photos.length}
        </Text>
      </View>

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

      <Modal visible={drawerOpen} animationType="slide" transparent>
        <View style={styles.drawerOverlay}>
          <View style={[styles.drawer, { backgroundColor: colors.surface }]}>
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
          <Pressable style={styles.backdrop} onPress={() => setDrawerOpen(false)} />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 8,
  },
  menuBtn: { padding: 4 },
  toolbarTitle: { flex: 1, fontSize: 17, fontWeight: '600' },
  count: { fontSize: 14 },
  drawerOverlay: { flex: 1, flexDirection: 'row' },
  drawer: { width: '78%', flex: 0 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  drawerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  drawerTitle: { fontSize: 18, fontWeight: '600' },
});
