import { getLocale, translator } from '../../../../../site/i18n';
import { apiFetch } from '../../../../../backend/client';
import { messages } from './i18n';
import type { ApiError, Genre, NewSong, Song } from '../shared/types';

const SLUG = 'video-audio-matcher';

const text = () => translator(messages, getLocale());

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await apiFetch(SLUG, path, init);
  } catch {
    throw new Error(text().t('errors.backend'));
  }
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const message = (body as ApiError | null)?.error;
    throw new Error(message ?? text().t('errors.request', { status: res.status }));
  }
  return body as T;
}

const json = (method: string, data: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data),
});

export const getGenres = () => request<Genre[]>('/api/genres');

export const getSongsByKeyword = (keyword: string) =>
  request<Song[]>(`/api/songs?keyword=${encodeURIComponent(keyword)}`);

export const createSong = (song: NewSong) => request<Song>('/api/songs', json('POST', song));
