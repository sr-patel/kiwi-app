import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo } from 'react';
import { PhotoDetailViewer } from '@/components/PhotoDetailViewer';
import { LoadingState, ErrorState } from '@/components/StateViews';
import { usePhotoDetail } from '@/hooks/usePhotos';
import { useAppStore } from '@/store';

export default function PhotoDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const navigationList = useAppStore((s) => s.navigationList);
  const allPhotos = useAppStore((s) => s.allPhotos);
  const { data: photo, isLoading, isError, refetch } = usePhotoDetail(id);

  const photosMap = useMemo(() => {
    const map = new Map<string, NonNullable<typeof photo>>();
    allPhotos?.forEach((p) => map.set(p.id, p));
    if (photo) map.set(photo.id, photo);
    return map;
  }, [allPhotos, photo]);

  if (isLoading) return <LoadingState message="Loading photo..." />;
  if (isError || !photo) {
    return <ErrorState message="Failed to load photo" onRetry={() => refetch()} />;
  }

  return (
    <PhotoDetailViewer
      photo={photo}
      navigationList={navigationList.length ? navigationList : [photo.id]}
      allPhotosMap={photosMap}
      onNavigate={(photoId) => router.setParams({ id: photoId })}
      onClose={() => router.back()}
    />
  );
}
