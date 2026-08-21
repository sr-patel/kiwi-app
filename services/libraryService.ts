import {
  BrowseEntry,
  BrowseResponse,
  DatabaseStats,
  FolderNode,
  HealthResponse,
  KiwiConfig,
  LibraryMetadata,
  PaginatedPhotosResponse,
  PhotoMetadata,
  FolderMetadata,
} from '@/types';
import { fetchWithRetry, getApiBaseUrl, getApiClient } from '@/services/api';
import { needsServerPreview, normalizeExtension } from '@/utils/imageFormats';
import { formatDate, formatFileSize, getFileType } from '@/utils/formatting';

class LibraryService {
  private getPhotoUrl(
    photoId: string,
    endpoint: 'file' | 'preview' | 'thumbnail',
    params: Record<string, string>,
  ): string {
    const query = new URLSearchParams(params);
    return `${getApiBaseUrl()}/api/photos/${encodeURIComponent(photoId)}/${endpoint}?${query}`;
  }

  getPhotoFileUrl(photoId: string, ext: string, name: string): string {
    return this.getPhotoUrl(photoId, 'file', {
      ext: normalizeExtension(ext),
      name,
    });
  }

  getPhotoPreviewUrl(photoId: string, ext: string, name: string): string {
    return this.getPhotoUrl(photoId, 'preview', {
      ext: normalizeExtension(ext),
      name,
    });
  }

  getPhotoDisplayUrl(photoId: string, ext: string, name: string): string {
    if (needsServerPreview(ext)) {
      return this.getPhotoPreviewUrl(photoId, ext, name);
    }
    return this.getPhotoFileUrl(photoId, ext, name);
  }

  getPhotoThumbnailUrl(photoId: string, name: string): string {
    return this.getPhotoUrl(photoId, 'thumbnail', { name });
  }

  formatFileSize = formatFileSize;
  formatDate = formatDate;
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
    if (randomSeed !== undefined) params.append('randomSeed', String(randomSeed));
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
    return fetchWithRetry<PhotoMetadata>(`/api/photos/${encodeURIComponent(id)}`);
  }

  async getPhotoMetadata(id: string): Promise<PhotoMetadata> {
    return fetchWithRetry<PhotoMetadata>(
      `/api/photos/${encodeURIComponent(id)}/metadata`,
    );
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

  private buildFolderTree(
    folders: FolderMetadata[],
    counts: Record<string, number>,
  ): FolderNode[] {
    const buildNode = (folder: FolderMetadata, nodePath: string[] = []): FolderNode => {
      return {
        id: folder.id,
        name: folder.name,
        description: folder.description,
        children: folder.children.map((child) => buildNode(child, [...nodePath, folder.name])),
        photoCount: counts[folder.id] ?? 0,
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
  }> {
    const [libraryMetadata, folderCounts] = await Promise.all([
      this.loadLibraryMetadata(),
      this.loadFolderCounts(),
    ]);
    return {
      folderTree: this.buildFolderTree(libraryMetadata.folders, folderCounts),
    };
  }
}

export const libraryService = new LibraryService();
