import { PhotoDetailViewer } from "@/components/PhotoDetailViewer";
import { ErrorState, LoadingState } from "@/components/StateViews";
import { usePhotoDetail } from "@/hooks/usePhotos";
import { useAppStore } from "@/store";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo } from "react";

export default function PhotoDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const navigationList = useAppStore((s) => s.navigationList);
  const allPhotos = useAppStore((s) => s.allPhotos);
  const { data: fetchedPhoto, isPending, refetch } = usePhotoDetail(id);

  const cachedPhoto = useMemo(
    () => allPhotos?.find((p) => p.id === id),
    [allPhotos, id],
  );

  const photo = fetchedPhoto ?? cachedPhoto;

  const photosMap = useMemo(() => {
    const map = new Map<string, NonNullable<typeof photo>>();
    allPhotos?.forEach((p) => map.set(p.id, p));
    if (fetchedPhoto) map.set(fetchedPhoto.id, fetchedPhoto);
    return map;
  }, [allPhotos, fetchedPhoto]);

  if (!photo) {
    if (isPending) return <LoadingState message="Loading photo..." />;
    return (
      <ErrorState message="Failed to load photo" onRetry={() => refetch()} />
    );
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
