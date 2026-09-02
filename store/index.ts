import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { AppActions, AppState, PhotoMetadata } from '@/types';

type AppStore = AppState & AppActions;

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      currentLibraryPath: null,
      sidebarOpen: false,
      sidebarWidth: 256,
      isLoading: false,
      theme: 'dark',
      accentColor: 'kiwi',
      settingsOpen: false,
      currentFolder: null,
      currentTag: null,
      allPhotos: null,
      currentView: { type: 'grid', thumbnailSize: 'medium' },
      filters: { tags: [], fileTypes: [] },
      sortOptions: { field: 'date', direction: 'desc' },
      selectedItems: [],
      navigationList: [],
      detailedPhoto: null,
      searchQuery: '',
      podcastMode: { enabled: false, audioTimeTracking: {} },
      audioPlayer: {
        isOpen: false,
        currentAudio: null,
        playlist: [],
        currentIndex: -1,
        isPlaying: false,
        volume: 1,
        isMuted: false,
        isShuffled: false,
        isLooped: false,
        currentTime: 0,
      },
      isMiniPlayer: false,
      useFolderThumbnails: true,
      enableColorIntegration: true,
      enablePodcastMode: false,
      defaultLandingPage: 'all',
      requestPageSize: 50,
      infoBoxSize: 100,
      hideControlsWithInfoBox: false,
      autoplayGifsInGrid: false,
      masonryColumns: 'auto',
      transitionEffect: 'slide',
      visualizerSettings: {
        visBarCount: 32,
        visBarRound: 0.4,
        visGlow: 12,
        visOpacity: 0.8,
        visType: 'Bars',
        visSmoothing: 0.7,
      },

      setCurrentLibraryPath: (path) => set({ currentLibraryPath: path }),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setIsLoading: (loading) => set({ isLoading: loading }),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),
      setAccentColor: (color) => set({ accentColor: color }),
      setSettingsOpen: (open) => set({ settingsOpen: open }),
      setCurrentFolder: (folderId) => set({ currentFolder: folderId, currentTag: null }),
      setCurrentTag: (tag) => set({ currentTag: tag, currentFolder: null }),
      setAllPhotos: (photos) => set({ allPhotos: photos }),
      setCurrentView: (view) => set({ currentView: view }),
      setFilters: (filters) => set({ filters }),
      setSortOptions: (sortOptions) => set({ sortOptions }),
      shuffleRandomOrder: () =>
        set((s) => ({
          sortOptions: { ...s.sortOptions, randomSeed: Date.now() },
        })),
      setSelectedItems: (items) => set({ selectedItems: items }),
      toggleSelectedItem: (itemId) =>
        set((s) => ({
          selectedItems: s.selectedItems.includes(itemId)
            ? s.selectedItems.filter((id) => id !== itemId)
            : [...s.selectedItems, itemId],
        })),
      setDetailedPhoto: (photoId) => set({ detailedPhoto: photoId }),
      setNavigationList: (ids) => set({ navigationList: ids }),
      setSearchQuery: (query) => set({ searchQuery: query }),

      togglePodcastMode: () =>
        set((s) => ({
          podcastMode: { ...s.podcastMode, enabled: !s.podcastMode.enabled },
        })),
      saveAudioTime: (audioId, time) =>
        set((s) => ({
          podcastMode: {
            ...s.podcastMode,
            audioTimeTracking: { ...s.podcastMode.audioTimeTracking, [audioId]: time },
          },
        })),
      getAudioTime: (audioId) => get().podcastMode.audioTimeTracking[audioId] || 0,
      clearAudioTime: (audioId) =>
        set((s) => {
          const tracking = { ...s.podcastMode.audioTimeTracking };
          delete tracking[audioId];
          return { podcastMode: { ...s.podcastMode, audioTimeTracking: tracking } };
        }),
      clearAllAudioTimes: () =>
        set((s) => ({
          podcastMode: { ...s.podcastMode, audioTimeTracking: {} },
        })),

      openAudioPlayer: (audio, playlist) =>
        set((s) => ({
          audioPlayer: {
            ...s.audioPlayer,
            isOpen: true,
            currentAudio: audio,
            playlist: playlist || [audio],
            currentIndex: playlist ? playlist.findIndex((item) => item.id === audio.id) : 0,
          },
        })),
      closeAudioPlayer: () =>
        set((s) => ({
          audioPlayer: {
            ...s.audioPlayer,
            isOpen: false,
            currentAudio: null,
            playlist: [],
            currentIndex: -1,
            isPlaying: false,
          },
        })),
      setAudioPlayerState: (updates) =>
        set((s) => ({ audioPlayer: { ...s.audioPlayer, ...updates } })),
      playNextAudio: () =>
        set((s) => {
          const { audioPlayer } = s;
          if (audioPlayer.playlist.length === 0) return s;
          let nextIndex = audioPlayer.currentIndex + 1;
          if (nextIndex >= audioPlayer.playlist.length) nextIndex = 0;
          return {
            audioPlayer: {
              ...audioPlayer,
              currentAudio: audioPlayer.playlist[nextIndex],
              currentIndex: nextIndex,
            },
          };
        }),
      playPreviousAudio: () =>
        set((s) => {
          const { audioPlayer } = s;
          if (audioPlayer.playlist.length === 0) return s;
          let prevIndex = audioPlayer.currentIndex - 1;
          if (prevIndex < 0) prevIndex = audioPlayer.playlist.length - 1;
          return {
            audioPlayer: {
              ...audioPlayer,
              currentAudio: audioPlayer.playlist[prevIndex],
              currentIndex: prevIndex,
            },
          };
        }),
      setMiniPlayer: (value) => set({ isMiniPlayer: value }),

      setVisualizerSettings: (settings) =>
        set((s) => ({
          visualizerSettings: { ...s.visualizerSettings, ...settings },
        })),
      setUseFolderThumbnails: (value) => set({ useFolderThumbnails: value }),
      setEnableColorIntegration: (value) => set({ enableColorIntegration: value }),
      setEnablePodcastMode: (value) => set({ enablePodcastMode: value }),
      setDefaultLandingPage: (page) => set({ defaultLandingPage: page }),
      setAutoplayGifsInGrid: (value) => set({ autoplayGifsInGrid: value }),
      setRequestPageSize: (size) =>
        set({
          requestPageSize: Number.isFinite(size)
            ? Math.max(10, Math.min(500, Math.floor(size)))
            : 50,
        }),
      setInfoBoxSize: (size) =>
        set({ infoBoxSize: Math.max(50, Math.min(150, Math.floor(size))) }),
      setHideControlsWithInfoBox: (value) => set({ hideControlsWithInfoBox: value }),
      setTransitionEffect: (effect) => set({ transitionEffect: effect }),
      setMasonryColumns: (columns) =>
        set({
          masonryColumns:
            columns === 'auto'
              ? 'auto'
              : Number.isFinite(columns)
                ? Math.max(1, Math.min(8, Math.floor(columns)))
                : 'auto',
        }),
    }),
    {
      name: 'kiwi-mobile-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        theme: state.theme,
        accentColor: state.accentColor,
        sidebarOpen: state.sidebarOpen,
        currentView: state.currentView,
        filters: state.filters,
        sortOptions: state.sortOptions,
        podcastMode: state.podcastMode,
        visualizerSettings: state.visualizerSettings,
        useFolderThumbnails: state.useFolderThumbnails,
        enableColorIntegration: state.enableColorIntegration,
        enablePodcastMode: state.enablePodcastMode,
        defaultLandingPage: state.defaultLandingPage,
        requestPageSize: state.requestPageSize,
        infoBoxSize: state.infoBoxSize,
        hideControlsWithInfoBox: state.hideControlsWithInfoBox,
        transitionEffect: state.transitionEffect,
        autoplayGifsInGrid: state.autoplayGifsInGrid,
        masonryColumns: state.masonryColumns,
        audioPlayer: {
          volume: state.audioPlayer.volume,
          isMuted: state.audioPlayer.isMuted,
          isShuffled: state.audioPlayer.isShuffled,
          isLooped: state.audioPlayer.isLooped,
        },
      }),
      merge: (persistedState, currentState) => {
        const persisted = (persistedState ?? {}) as Partial<AppStore>;
        return {
          ...currentState,
          ...persisted,
          audioPlayer: {
            ...currentState.audioPlayer,
            ...persisted.audioPlayer,
            isOpen: false,
            currentAudio: null,
            playlist: [],
            currentIndex: -1,
            isPlaying: false,
            currentTime: 0,
          },
        };
      },
    },
  ),
);
