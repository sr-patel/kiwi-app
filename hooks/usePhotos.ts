import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { libraryService } from '@/services/libraryService';
import { PaginatedPhotosResponse } from '@/types';
import { useAppStore } from '@/store';

type SortOptions = {
  field: string;
  direction: 'asc' | 'desc';
  randomSeed?: number;
  enabled?: boolean;
};

export function useInfinitePhotos(folderId: string | null, sortOptions?: SortOptions) {
  const requestPageSize = useAppStore((s) => s.requestPageSize);

  return useInfiniteQuery<PaginatedPhotosResponse, Error>({
    queryKey: [
      'photos',
      folderId,
      sortOptions?.field || 'mtime',
      sortOptions?.direction || 'desc',
      sortOptions?.randomSeed ?? null,
    ],
    queryFn: async ({ pageParam = 0 }) => {
      const limit = requestPageSize || 50;
      const offset = (pageParam as number) * limit;
      return libraryService.loadPaginatedPhotos(
        folderId,
        limit,
        offset,
        sortOptions?.field || 'mtime',
        sortOptions?.direction?.toUpperCase() || 'DESC',
        sortOptions?.randomSeed,
      );
    },
    getNextPageParam: (lastPage, allPages) => {
      const totalLoaded = allPages.reduce((sum, page) => sum + page.photos.length, 0);
      return totalLoaded < lastPage.total ? allPages.length : undefined;
    },
    initialPageParam: 0,
    staleTime: 5 * 60 * 1000,
    enabled: sortOptions?.enabled !== false,
  });
}

export function useInfiniteTagPhotos(tag: string | null) {
  const requestPageSize = useAppStore((s) => s.requestPageSize);

  return useInfiniteQuery<PaginatedPhotosResponse, Error>({
    queryKey: ['tagPhotos', tag],
    queryFn: async ({ pageParam = 0 }) => {
      const limit = requestPageSize || 50;
      const offset = (pageParam as number) * limit;
      return libraryService.getPhotosByTag(tag!, limit, offset);
    },
    getNextPageParam: (lastPage, allPages) => {
      const totalLoaded = allPages.reduce((sum, page) => sum + page.photos.length, 0);
      return totalLoaded < lastPage.total ? allPages.length : undefined;
    },
    initialPageParam: 0,
    enabled: !!tag,
    staleTime: 5 * 60 * 1000,
  });
}

export function useInfiniteSearch(query: string) {
  const requestPageSize = useAppStore((s) => s.requestPageSize);

  return useInfiniteQuery<PaginatedPhotosResponse, Error>({
    queryKey: ['search', query],
    queryFn: async ({ pageParam = 0 }) => {
      const limit = requestPageSize || 50;
      const offset = (pageParam as number) * limit;
      return libraryService.searchPhotos(query, limit, offset);
    },
    getNextPageParam: (lastPage, allPages) => {
      const totalLoaded = allPages.reduce((sum, page) => sum + page.photos.length, 0);
      return totalLoaded < lastPage.total ? allPages.length : undefined;
    },
    initialPageParam: 0,
    enabled: query.length >= 2,
    staleTime: 2 * 60 * 1000,
  });
}

export function useFolderTree() {
  return useQuery({
    queryKey: ['libraryInit'],
    queryFn: () => libraryService.initializeLibrary(),
    staleTime: 10 * 60 * 1000,
  });
}

export function useDatabaseStats() {
  return useQuery({
    queryKey: ['databaseStats'],
    queryFn: () => libraryService.getDatabaseStats(),
    staleTime: 60 * 1000,
  });
}

export function useTagCounts() {
  return useQuery({
    queryKey: ['tagCounts'],
    queryFn: () => libraryService.getTagCounts(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useSearchCount(query: string) {
  return useQuery({
    queryKey: ['searchCount', query],
    queryFn: () => libraryService.getSearchCount(query),
    enabled: query.length >= 2,
    staleTime: 30 * 1000,
  });
}

export function usePhotoDetail(id: string) {
  return useQuery({
    queryKey: ['photo', id],
    queryFn: () => libraryService.getPhotoMetadata(id),
    enabled: !!id,
  });
}

export function useSyncStatus() {
  return useQuery({
    queryKey: ['syncStatus'],
    queryFn: () => libraryService.getSyncStatus(),
    refetchInterval: 30000,
  });
}
