import type { AnalyzeResponse, ApiError, Genre, NewSong, Song } from '../shared/types';

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch {
    throw new Error('Could not reach the server. Is the API running?');
  }
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const message = (body as ApiError | null)?.error;
    throw new Error(message ?? `Request failed (${res.status})`);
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

export const analyzeFrames = (frames: string[]) =>
  request<AnalyzeResponse>('/api/analyze', json('POST', { frames }));
