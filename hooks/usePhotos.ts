import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { libraryService } from '@/services/libraryService';
import { PaginatedPhotosResponse } from '@/types';
import { useAppStore } from '@/store';

const TAG_CACHE_MS = 30 * 60 * 1000;
const TAG_GC_MS = 24 * 60 * 60 * 1000;

type SortOptions = {
  field: string;
  direction: 'asc' | 'desc';
  randomSeed?: number;
  enabled?: boolean;
};

function getNextPageParam(
  lastPage: PaginatedPhotosResponse,
  allPages: PaginatedPhotosResponse[],
): number | undefined {
  if (lastPage.photos.length === 0) return undefined;
  const totalLoaded = allPages.reduce((sum, page) => sum + page.photos.length, 0);
  return totalLoaded < lastPage.total ? allPages.length : undefined;
}

export function useInfinitePhotos(folderId: string | null, sortOptions?: SortOptions) {
  const requestPageSize = useAppStore((s) => s.requestPageSize);

  return useInfiniteQuery<PaginatedPhotosResponse, Error>({
    queryKey: [
      'photos',
      folderId,
      sortOptions?.field || 'mtime',
      sortOptions?.direction || 'desc',
      sortOptions?.randomSeed ?? null,
      requestPageSize,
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
    getNextPageParam,
    initialPageParam: 0,
    staleTime: 5 * 60 * 1000,
    enabled: sortOptions?.enabled !== false,
  });
}

export function useInfiniteTagPhotos(tag: string | null) {
  const requestPageSize = useAppStore((s) => s.requestPageSize);

  return useInfiniteQuery<PaginatedPhotosResponse, Error>({
    queryKey: ['tagPhotos', tag, requestPageSize],
    queryFn: async ({ pageParam = 0 }) => {
      const limit = requestPageSize || 50;
      const offset = (pageParam as number) * limit;
      return libraryService.getPhotosByTag(tag!, limit, offset);
    },
    getNextPageParam,
    initialPageParam: 0,
    enabled: !!tag,
    staleTime: TAG_CACHE_MS,
    gcTime: TAG_GC_MS,
    retry: 2,
  });
}

export function useInfiniteSearch(query: string) {
  const requestPageSize = useAppStore((s) => s.requestPageSize);
  const normalizedQuery = query.trim();

  return useInfiniteQuery<PaginatedPhotosResponse, Error>({
    queryKey: ['search', normalizedQuery, requestPageSize],
    queryFn: async ({ pageParam = 0 }) => {
      const limit = requestPageSize || 50;
      const offset = (pageParam as number) * limit;
      return libraryService.searchPhotos(normalizedQuery, limit, offset);
    },
    getNextPageParam,
    initialPageParam: 0,
    enabled: normalizedQuery.length >= 2,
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

export function useTagCounts() {
  return useQuery({
    queryKey: ['tagCounts'],
    queryFn: () => libraryService.getTagCounts(),
    staleTime: TAG_CACHE_MS,
    gcTime: TAG_GC_MS,
    retry: 1,
    refetchOnMount: false,
  });
}

export function useTags() {
  return useQuery({
    queryKey: ['tags'],
    queryFn: () => libraryService.getTags(),
    staleTime: TAG_CACHE_MS,
    gcTime: TAG_GC_MS,
  });
}

export function useSearchCount(query: string) {
  const normalizedQuery = query.trim();

  return useQuery({
    queryKey: ['searchCount', normalizedQuery],
    queryFn: () => libraryService.getSearchCount(normalizedQuery),
    enabled: normalizedQuery.length >= 2,
    staleTime: 30 * 1000,
  });
}

export function usePhotoDetail(id: string) {
  const allPhotos = useAppStore((s) => s.allPhotos);
  const cached = allPhotos?.find((p) => p.id === id);

  return useQuery({
    queryKey: ['photo', id],
    queryFn: () => libraryService.getPhotoMetadata(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    placeholderData: cached,
  });
}
