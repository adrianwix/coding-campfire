import { useRef, useState, type FormEvent, type ChangeEvent } from 'react';
import { type GenreDescriptive } from '../../shared/genre-to-descriptive';
import type { AnalyzeResponse } from '../../shared/types';

interface InputProps {
  /** Called with the video's URL (typed link, or an object URL of the chosen file). */
  onSource: (src: string) => void;
  disabled?: boolean;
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

const Input = ({ onSource, disabled }: InputProps) => {
  const [input, setInput] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const objectUrl = useRef<string | null>(null);

  const start = onSource;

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
        disabled={disabled}
      />
      <button className="btn btn-primary ms-2 my-1" type="submit" disabled={disabled}>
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
        disabled={disabled}
        onClick={() => fileRef.current?.click()}
      >
        Upload a video file
      </button>
    </form>
  );
};

export default Input;
