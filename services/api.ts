import axios, { AxiosInstance } from 'axios';
import { normalizeServerUrl } from '@/utils/formatting';

let baseUrl = '';
let client: AxiosInstance | null = null;

export function setApiBaseUrl(url: string) {
  const normalizedUrl = normalizeServerUrl(url);
  if (client && baseUrl === normalizedUrl) return;

  baseUrl = normalizedUrl;
  client = axios.create({
    baseURL: baseUrl,
    timeout: 30000,
    headers: { 'Content-Type': 'application/json' },
  });
}

export function clearApiBaseUrl() {
  baseUrl = '';
  client = null;
}

export function getApiBaseUrl(): string {
  return baseUrl;
}

export function getApiClient(): AxiosInstance {
  if (!client) {
    throw new Error('API base URL not configured. Call setApiBaseUrl first.');
  }
  return client;
}

export function isApiConfigured(): boolean {
  return !!client && !!baseUrl;
}

export async function fetchWithRetry<T>(
  path: string,
  retries = 2,
): Promise<T> {
  const api = getApiClient();
  let lastError: unknown;
  for (let i = 0; i <= retries; i++) {
    try {
      const response = await api.get<T>(path);
      return response.data;
    } catch (error) {
      lastError = error;
      const status = axios.isAxiosError(error) ? error.response?.status : undefined;
      const shouldRetry = status === undefined || status === 408 || status === 429 || status >= 500;

      if (i < retries && shouldRetry) {
        await new Promise((r) => setTimeout(r, 500 * (i + 1)));
      } else {
        break;
      }
    }
  }
  throw lastError;
}
