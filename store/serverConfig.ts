import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

const SERVER_URL_KEY = 'kiwi-server-url';

interface ServerConfigState {
  serverUrl: string | null;
  isConfigured: boolean;
  isHydrated: boolean;
  setServerUrl: (url: string) => Promise<void>;
  clearServerUrl: () => Promise<void>;
  hydrate: () => Promise<void>;
}

export const useServerConfig = create<ServerConfigState>()((set) => ({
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
    const url = await AsyncStorage.getItem(SERVER_URL_KEY);
    set({ serverUrl: url, isConfigured: !!url, isHydrated: true });
  },
}));

export async function getStoredServerUrl(): Promise<string | null> {
  return AsyncStorage.getItem(SERVER_URL_KEY);
}
