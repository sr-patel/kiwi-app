import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

const SERVER_URL_KEY = 'kiwi-server-url';

interface ServerConfigState {
  serverUrl: string | null;
  isConfigured: boolean;
  isHydrated: boolean;
  setServerUrl: (url: string) => Promise<void>;
  clearServerUrl: () => Promise<void>;
  hydrate: () => Promise<void>;
}

let hydrationPromise: Promise<void> | null = null;

export const useServerConfig = create<ServerConfigState>()((set, get) => ({
  serverUrl: null,
  isConfigured: false,
  isHydrated: false,

  setServerUrl: async (url: string) => {
    await AsyncStorage.setItem(SERVER_URL_KEY, url);
    set({ serverUrl: url, isConfigured: true });
  },

  clearServerUrl: async () => {
    await AsyncStorage.removeItem(SERVER_URL_KEY);
    set({ serverUrl: null, isConfigured: false });
  },

  hydrate: async () => {
    if (get().isHydrated) return;
    if (!hydrationPromise) {
      hydrationPromise = AsyncStorage.getItem(SERVER_URL_KEY)
        .then((url) => {
          set({ serverUrl: url, isConfigured: !!url });
        })
        .finally(() => {
          set({ isHydrated: true });
          hydrationPromise = null;
        });
    }
    return hydrationPromise;
  },
}));

export async function getStoredServerUrl(): Promise<string | null> {
  return AsyncStorage.getItem(SERVER_URL_KEY);
}
