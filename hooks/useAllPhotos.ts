import { useQuery } from '@tanstack/react-query';
import { libraryService } from '@/services/libraryService';
import { PhotoMetadata } from '@/types';

type AllPhotosSortOptions = {
  field: string;
  direction: 'asc' | 'desc';
  randomSeed?: number;
};

export function useAllPhotos(
  folderId: string | null,
  sortOptions?: AllPhotosSortOptions,
) {
  return useQuery<PhotoMetadata[], Error>({
    queryKey: ['all-photos', folderId, sortOptions],
    queryFn: async () => {
      if (sortOptions?.field !== 'random') return [];
      const result = await libraryService.loadPaginatedPhotos(
        folderId,
        10000,
        0,
        sortOptions.field,
        sortOptions.direction,
        sortOptions.randomSeed,
      );
      return result.photos;
    },
    enabled: sortOptions?.field === 'random',
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
}
