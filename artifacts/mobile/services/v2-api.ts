import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { getNkapApiBaseUrl } from '@/constants/api';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL?.trim() || getNkapApiBaseUrl()).replace(/\/+$/, '');
const SESSION_KEY = 'mboa_flix_v2_session';
export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
export async function request<T>(path: string, method = 'GET', body?: unknown, token?: string): Promise<T> {
  if (!__DEV__ && !API_URL.startsWith('https://')) throw new Error('HTTPS required');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(API_URL + '/api/v2/' + path, {
      method, signal: controller.signal, headers: {
        Accept: 'application/json', ...(body !== undefined ? {'Content-Type':'application/json'} : {}),
        ...(token ? {Authorization: 'Bearer ' + token} : {}),
      }, ...(body !== undefined ? {body:JSON.stringify(body)} : {}),
    });
    if (response.status === 204) return undefined as T;
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      const details = payload?.error ?? payload?.detail;
      const message = typeof details === 'string' ? details :
        details && typeof details === 'object' ? Object.values(details).flat().join(' ') : 'Request failed.';
      throw new ApiError(response.status, message);
    }
    return payload as T;
  } finally { clearTimeout(timer); }
}
// Browser tokens deliberately stay in memory: no localStorage credentials.
export async function readSession() { return Platform.OS === 'web' ? null : SecureStore.getItemAsync(SESSION_KEY); }
export async function writeSession(token: string | null) {
  if (Platform.OS === 'web') return;
  if (token) await SecureStore.setItemAsync(SESSION_KEY, token);
  else await SecureStore.deleteItemAsync(SESSION_KEY);
}
