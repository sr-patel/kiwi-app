import {
  BrowseEntry,
  BrowseResponse,
  DatabaseStats,
  FolderNode,
  HealthResponse,
  KiwiConfig,
  LibraryMetadata,
  MTimeData,
  PaginatedPhotosResponse,
  PhotoMetadata,
  FolderCache,
  FolderMetadata,
} from '@/types';
import { fetchWithRetry, getApiBaseUrl, getApiClient } from '@/services/api';
import { needsServerPreview } from '@/utils/imageFormats';
import { formatFileSize, getFileType } from '@/utils/formatting';

class LibraryService {
  getPhotoFileUrl(photoId: string, ext: string, name: string): string {
    return `${getApiBaseUrl()}/api/photos/${photoId}/file?ext=${ext}&name=${encodeURIComponent(name)}`;
  }

  getPhotoDisplayUrl(photoId: string, ext: string, name: string): string {
    if (needsServerPreview(ext)) {
      return `${getApiBaseUrl()}/api/photos/${photoId}/preview?ext=${ext}&name=${encodeURIComponent(name)}`;
    }
    return this.getPhotoFileUrl(photoId, ext, name);
  }

  getPhotoThumbnailUrl(photoId: string, name: string): string {
    return `${getApiBaseUrl()}/api/photos/${photoId}/thumbnail?name=${encodeURIComponent(name)}`;
  }

  formatFileSize = formatFileSize;
  formatDate = (timestamp: number) => new Date(timestamp).toLocaleDateString();
  getFileType = getFileType;

  async checkHealth(): Promise<HealthResponse> {
    return fetchWithRetry<HealthResponse>('/api/health');
  }

  async getConfig(): Promise<KiwiConfig> {
    return fetchWithRetry<KiwiConfig>('/api/config');
  }

  async updateConfig(updates: Partial<KiwiConfig>): Promise<KiwiConfig> {
    const api = getApiClient();
    const response = await api.put<KiwiConfig>('/api/config', updates);
    return response.data;
  }

  async validateLibraryPath(path: string): Promise<{ valid: boolean; message?: string }> {
    const api = getApiClient();
    const response = await api.post<{ valid: boolean; message?: string }>('/api/config/validate', {
      libraryPath: path,
    });
    return response.data;
  }

  async browseDirectories(path = ''): Promise<BrowseResponse> {
    const params = path ? `?path=${encodeURIComponent(path)}` : '';
    return fetchWithRetry<BrowseResponse>(`/api/config/browse${params}`);
  }

  async getBrowseRoots(): Promise<string[]> {
    return fetchWithRetry<string[]>('/api/config/browse-roots');
  }

  async loadLibraryMetadata(): Promise<LibraryMetadata> {
    return fetchWithRetry<LibraryMetadata>('/api/library/metadata');
  }

  async loadMTimeData(): Promise<MTimeData> {
    return fetchWithRetry<MTimeData>('/api/library/mtime');
  }

  async loadPaginatedPhotos(
    folderId: string | null,
    limit = 50,
    offset = 0,
    orderBy = 'mtime',
    orderDirection = 'DESC',
    randomSeed?: number,
  ): Promise<PaginatedPhotosResponse> {
    const params = new URLSearchParams({
      limit: String(limit),
      offset: String(offset),
      orderBy,
      orderDirection,
    });
    if (randomSeed) params.append('randomSeed', String(randomSeed));
    if (folderId) params.append('folderId', folderId);
    return fetchWithRetry<PaginatedPhotosResponse>(`/api/photos?${params}`);
  }

  async searchPhotos(
    query: string,
    limit = 50,
    offset = 0,
  ): Promise<PaginatedPhotosResponse> {
    const params = new URLSearchParams({
      q: query,
      limit: String(limit),
      offset: String(offset),
    });
    const data = await fetchWithRetry<PaginatedPhotosResponse | PhotoMetadata[]>(
      `/api/search/photos?${params}`,
    );
    if (Array.isArray(data)) {
      return { photos: data, total: data.length };
    }
    return data;
  }

  async getSearchCount(query: string): Promise<number> {
    const data = await fetchWithRetry<{ count: number }>(
      `/api/search/count?q=${encodeURIComponent(query)}`,
    );
    return data.count;
  }

  async getPhotoById(id: string): Promise<PhotoMetadata> {
    return fetchWithRetry<PhotoMetadata>(`/api/photos/${id}`);
  }

  async getPhotoMetadata(id: string): Promise<PhotoMetadata> {
    return fetchWithRetry<PhotoMetadata>(`/api/photos/${id}/metadata`);
  }

  async loadFolderCounts(): Promise<Record<string, number>> {
    return fetchWithRetry<Record<string, number>>('/api/folders/counts');
  }

  async loadRecursiveFolderCounts(): Promise<Record<string, number>> {
    return fetchWithRetry<Record<string, number>>('/api/folders/counts/recursive');
  }

  async getTotalPhotoCount(): Promise<number> {
    const data = await fetchWithRetry<{ count: number }>('/api/photos/count');
    return data.count || 0;
  }

  async getTags(): Promise<string[]> {
    return fetchWithRetry<string[]>('/api/tags');
  }

  async getTagCounts(): Promise<Record<string, number>> {
    return fetchWithRetry<Record<string, number>>('/api/tags/counts');
  }

  async getPhotosByTag(
    tag: string,
    limit = 50,
    offset = 0,
  ): Promise<PaginatedPhotosResponse> {
    const params = new URLSearchParams({
      limit: String(limit),
      offset: String(offset),
    });
    return fetchWithRetry<PaginatedPhotosResponse>(
      `/api/tags/${encodeURIComponent(tag)}/photos?${params}`,
    );
  }

  async getDatabaseStats(): Promise<DatabaseStats> {
    return fetchWithRetry<DatabaseStats>('/api/database/stats');
  }

  async getSyncStatus(): Promise<{ active: boolean; lastReconcile?: string }> {
    return fetchWithRetry<{ active: boolean; lastReconcile?: string }>('/api/sync/status');
  }

  async refreshDatabase(): Promise<void> {
    const api = getApiClient();
    await api.post('/api/database/refresh');
  }

  private buildFolderCache(photos: PhotoMetadata[], mtimeData: MTimeData): FolderCache {
    const photoToFolder: Record<string, string[]> = {};
    const folderToPhotos: Record<string, string[]> = {};

    photos.forEach((photo) => {
      photoToFolder[photo.id] = photo.folders || [];
      photo.folders?.forEach((folderId) => {
        if (!folderToPhotos[folderId]) folderToPhotos[folderId] = [];
        folderToPhotos[folderId].push(photo.id);
      });
    });

    return { photoToFolder, folderToPhotos, lastUpdate: Date.now(), mtimeData };
  }

  private buildFolderTree(
    folders: FolderMetadata[],
    photos: PhotoMetadata[],
    folderCache: FolderCache,
  ): FolderNode[] {
    const photoMap = new Map(photos.map((p) => [p.id, p]));

    const buildNode = (folder: FolderMetadata, nodePath: string[] = []): FolderNode => {
      const folderPhotos = folderCache.folderToPhotos[folder.id] || [];
      const nodePhotos = folderPhotos
        .map((id) => photoMap.get(id))
        .filter((p): p is PhotoMetadata => p !== undefined);

      return {
        id: folder.id,
        name: folder.name,
        description: folder.description,
        children: folder.children.map((child) => buildNode(child, [...nodePath, folder.name])),
        photos: nodePhotos,
        photoCount: nodePhotos.length,
        modificationTime: folder.modificationTime,
        tags: folder.tags,
        icon: folder.icon,
        path: [...nodePath, folder.name],
      };
    };

    return folders.map((folder) => buildNode(folder));
  }

  async initializeLibrary(): Promise<{
    folderTree: FolderNode[];
    folderCache: FolderCache;
    allPhotos: PhotoMetadata[];
  } | null> {
    try {
      const libraryMetadata = await this.loadLibraryMetadata();
      const mtimeData = await this.loadMTimeData();
      const data = await fetchWithRetry<{ photos: PhotoMetadata[] }>('/api/photos?limit=100000');
      const allPhotos = data.photos || [];
      const folderCache = this.buildFolderCache(allPhotos, mtimeData);
      const folderTree = this.buildFolderTree(libraryMetadata.folders, allPhotos, folderCache);
      return { folderTree, folderCache, allPhotos };
    } catch {
      return null;
    }
  }
}

export const libraryService = new LibraryService();
