export interface PhotoMetadata {
  id: string;
  name: string;
  size: number;
  btime: number;
  mtime: number;
  ext: string;
  tags: string[];
  folders: string[];
  isDeleted: boolean;
  url: string;
  annotation: string;
  modificationTime: number;
  width: number;
  height: number;
  lastModified: number;
  palettes?: Array<{ color: number[]; ratio: number }>;
  duration?: number;
  fps?: number;
  bitrate?: number;
  codec?: string;
  sampleRate?: number;
  channels?: number;
  camera?: string;
  dateTime?: string;
  gps_latitude?: number;
  gps_longitude?: number;
  gps_altitude?: number;
  exif_data?: string;
}

export interface FolderMetadata {
  id: string;
  name: string;
  description: string;
  children: FolderMetadata[];
  modificationTime: number;
  tags: string[];
  extendTags: string[];
  pinyin: string;
  password: string;
  passwordTips: string;
  icon?: string;
}

export interface LibraryMetadata {
  folders: FolderMetadata[];
  smartFolders: unknown[];
  quickAccess: unknown[];
  tagsGroups: unknown[];
  modificationTime: number;
  applicationVersion: string;
}

export interface MTimeData {
  [photoId: string]: number;
}

export interface FolderCache {
  photoToFolder: { [photoId: string]: string[] };
  folderToPhotos: { [folderId: string]: string[] };
  lastUpdate: number;
  mtimeData: MTimeData;
}

export interface FolderNode {
  id: string;
  name: string;
  description: string;
  children: FolderNode[];
  photos: PhotoMetadata[];
  photoCount: number;
  modificationTime: number;
  tags: string[];
  icon?: string;
  path: string[];
}

export type AccentColor =
  | 'kiwi'
  | 'orange'
  | 'blue'
  | 'green'
  | 'purple'
  | 'red'
  | 'pink'
  | 'teal'
  | 'indigo'
  | 'cyan'
  | 'lime'
  | 'amber';

export interface AppState {
  currentLibraryPath: string | null;
  sidebarOpen: boolean;
  sidebarWidth: number;
  isLoading: boolean;
  theme: 'light' | 'dark';
  accentColor: AccentColor;
  settingsOpen: boolean;
  currentFolder: string | null;
  currentTag: string | null;
  folderCache: FolderCache | null;
  folderTree: FolderNode[] | null;
  allPhotos: PhotoMetadata[] | null;
  currentView: {
    type: 'grid' | 'list';
    thumbnailSize: 'small' | 'medium' | 'large';
  };
  filters: {
    tags: string[];
    fileTypes: string[];
  };
  sortOptions: {
    field: 'name' | 'date' | 'date_created' | 'date_updated' | 'size' | 'type' | 'dimensions' | 'tags' | 'random';
    direction: 'asc' | 'desc';
    randomSeed?: number;
  };
  selectedItems: string[];
  navigationList: string[];
  detailedPhoto: string | null;
  searchQuery: string;
  podcastMode: {
    enabled: boolean;
    audioTimeTracking: { [audioId: string]: number };
  };
  audioPlayer: {
    isOpen: boolean;
    currentAudio: PhotoMetadata | null;
    playlist: PhotoMetadata[];
    currentIndex: number;
    isPlaying: boolean;
    volume: number;
    isMuted: boolean;
    isShuffled: boolean;
    isLooped: boolean;
    currentTime: number;
  };
  isMiniPlayer: boolean;
  useFolderThumbnails?: boolean;
  enableColorIntegration?: boolean;
  enablePodcastMode?: boolean;
  defaultLandingPage?: 'dashboard' | 'all';
  requestPageSize: number;
  infoBoxSize: number;
  hideControlsWithInfoBox?: boolean;
  transitionEffect?: 'none' | 'slide' | 'fade' | 'zoom';
  autoplayGifsInGrid?: boolean;
  masonryColumns: number;
  visualizerSettings: {
    visBarCount: number;
    visBarRound: number;
    visGlow: number;
    visOpacity: number;
    visType: string;
    visSmoothing: number;
  };
}

export interface AppActions {
  setCurrentLibraryPath: (path: string) => void;
  setSidebarOpen: (open: boolean) => void;
  setIsLoading: (loading: boolean) => void;
  toggleTheme: () => void;
  setAccentColor: (color: AccentColor) => void;
  setSettingsOpen: (open: boolean) => void;
  setCurrentFolder: (folderId: string | null) => void;
  setCurrentTag: (tag: string | null) => void;
  setFolderCache: (cache: FolderCache | null) => void;
  setFolderTree: (tree: FolderNode[] | null) => void;
  setAllPhotos: (photos: PhotoMetadata[] | null) => void;
  setCurrentView: (view: AppState['currentView']) => void;
  setFilters: (filters: AppState['filters']) => void;
  setSortOptions: (sortOptions: AppState['sortOptions']) => void;
  setSelectedItems: (items: string[]) => void;
  toggleSelectedItem: (itemId: string) => void;
  setDetailedPhoto: (photoId: string | null) => void;
  setSearchQuery: (query: string) => void;
  togglePodcastMode: () => void;
  saveAudioTime: (audioId: string, time: number) => void;
  getAudioTime: (audioId: string) => number;
  clearAudioTime: (audioId: string) => void;
  clearAllAudioTimes: () => void;
  openAudioPlayer: (audio: PhotoMetadata, playlist?: PhotoMetadata[]) => void;
  closeAudioPlayer: () => void;
  setAudioPlayerState: (updates: Partial<AppState['audioPlayer']>) => void;
  playNextAudio: () => void;
  playPreviousAudio: () => void;
  setMiniPlayer: (value: boolean) => void;
  setVisualizerSettings: (settings: Partial<AppState['visualizerSettings']>) => void;
  setUseFolderThumbnails: (value: boolean) => void;
  setEnableColorIntegration: (value: boolean) => void;
  setEnablePodcastMode: (value: boolean) => void;
  setDefaultLandingPage: (page: 'dashboard' | 'all') => void;
  setAutoplayGifsInGrid: (value: boolean) => void;
  setRequestPageSize: (size: number) => void;
  setInfoBoxSize: (size: number) => void;
  setHideControlsWithInfoBox: (value: boolean) => void;
  setTransitionEffect: (effect: 'none' | 'slide' | 'fade' | 'zoom') => void;
  setNavigationList: (ids: string[]) => void;
  shuffleRandomOrder: () => void;
  setMasonryColumns: (columns: number) => void;
}

export interface PaginatedPhotosResponse {
  photos: PhotoMetadata[];
  total: number;
  totalSize?: number;
}

export interface KiwiConfig {
  libraryPath: string;
  browseRoots: string[];
  requestPageSize: number;
  defaultTheme: string;
  defaultAccentColor: string;
  enableCache: boolean;
  cacheValidityHours: number;
  enablePodcastMode: boolean;
  enableColorIntegration: boolean;
  useFolderThumbnails: boolean;
  autoplayGifsInGrid: boolean;
  hideControlsWithInfoBox: boolean;
  infoBoxSize: number;
  sidebarWidth: number;
  defaultSidebarOpen: boolean;
  _configured?: boolean;
  _validation?: { valid: boolean; message?: string };
}

export interface DatabaseStats {
  totalPhotos: number;
  totalFolders: number;
  totalTags: number;
  dbSize: number;
  totalSize: number;
  lastRefresh: string | null;
  fileTypes: Record<string, number>;
  analytics?: {
    topFolders: Array<{ folderId: string; name: string; count: number }>;
    topTags: Array<{ tag: string; count: number }>;
    recentActivity: unknown[];
  };
}

export interface BrowseEntry {
  name: string;
  path: string;
  isLibrary: boolean;
  libraryValid?: boolean;
  isDirectory?: boolean;
}

export interface BrowseResponse {
  path: string | null;
  parent: string | null;
  entries: BrowseEntry[];
  error?: string;
}

export interface HealthResponse {
  status: string;
  configured: boolean;
  watcher?: { active: boolean; lastReconcile?: string };
}
