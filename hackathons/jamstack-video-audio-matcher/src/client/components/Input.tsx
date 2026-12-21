import { useRef, useState, type FormEvent, type ChangeEvent } from 'react';
import GenreToDescriptive, { type GenreDescriptive } from '../../shared/genre-to-descriptive';
import type { AnalyzeResponse } from '../../shared/types';
import { analyzeFrames } from '../api';
import { grabFrames } from '../frames';

interface InputProps {
  upDateSearchGenre: (genre: string) => void;
  updateVideoUrl: (url: string) => void;
  onError: (message: string) => void;
}

type Matches = Record<string, number>;

export function reduceAPIresponseToOneArray(response: AnalyzeResponse): string[] {
  const conceptsOfVideo: string[] = [];
  response.frames.forEach((frame) => {
    frame.concepts.forEach((concept) => {
      if (!conceptsOfVideo.includes(concept)) conceptsOfVideo.push(concept);
    });
  });
  return conceptsOfVideo;
}

export function showMatch(conceptsOfVideo: string[], genres: GenreDescriptive[]): Matches {
  const matches: Matches = { oriental: 0, jazz: 0, rock: 0, folk: 0, ambient: 0 };
  conceptsOfVideo.forEach((concept) => {
    genres.forEach((genre) => {
      if (genre.descriptive.includes(concept)) matches[genre.name]++;
    });
  });
  return matches;
}

export function findBestMatch(matches: Matches): string {
  let bestMatch = '';
  let numberOfMatches = 0;
  for (const key in matches) {
    if (matches[key] > numberOfMatches) {
      bestMatch = key;
      numberOfMatches = matches[key];
    }
  }
  // we will need to handle the No Match properly later
  return bestMatch || 'no match!!';
}

const Input = ({ upDateSearchGenre, updateVideoUrl, onError }: InputProps) => {
  const [input, setInput] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const objectUrl = useRef<string | null>(null);

  const recognition = async (src: string) => {
    try {
      const frames = await grabFrames(src);
      const response = await analyzeFrames(frames);
      const concepts = reduceAPIresponseToOneArray(response);
      const matches = showMatch(concepts, GenreToDescriptive);
      upDateSearchGenre(findBestMatch(matches));
    } catch (e) {
      onError(e instanceof Error ? e.message : String(e));
    }
  };

  const start = (src: string) => {
    updateVideoUrl(src);
    void recognition(src);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const url = input.trim();
    if (!url) return;
    start(url);
    setInput('');
  };

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    objectUrl.current = URL.createObjectURL(file);
    start(objectUrl.current);
    e.target.value = '';
  };

  return (
    <form
      className="my-4 d-flex flex-wrap align-items-center justify-content-center"
      onSubmit={handleSubmit}
    >
      <input
        className="form-control my-1 match-input"
        type="text"
        placeholder="Put link to your video here"
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />
      <button className="btn btn-primary ms-2 my-1" type="submit">
        Submit
      </button>
      <span className="mx-2 my-1">or</span>
      <input
        ref={fileRef}
        type="file"
        accept="video/*"
        className="d-none"
        onChange={handleFile}
      />
      <button
        className="btn btn-outline-primary my-1"
        type="button"
        onClick={() => fileRef.current?.click()}
      >
        Upload a video file
      </button>
    </form>
  );
};

export default Input;
