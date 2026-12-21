export interface Genre {
  id: number;
  name: string;
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  url: string;
  genre_id: number;
}

export interface NewSong {
  title: string;
  artist: string;
  url: string;
  genre_id: number;
}

/** Same shape idea as Clarifai's video response: concepts per frame. */
export interface AnalyzeResponse {
  frames: { concepts: string[] }[];
}

export interface ApiError {
  error: string;
}
