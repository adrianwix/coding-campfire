import type { GenreDescriptive } from '../shared/genre-to-descriptive';
import GenreToDescriptive from '../shared/genre-to-descriptive';
import type { AnalyzeResponse } from '../shared/types';

type Matches = Record<string, number>;

/** Every concept the analysis saw, once, in the order first seen. */
export function reduceAPIresponseToOneArray(response: AnalyzeResponse): string[] {
  const conceptsOfVideo: string[] = [];
  response.frames.forEach((frame) => {
    frame.concepts.forEach((concept) => {
      if (!conceptsOfVideo.includes(concept)) conceptsOfVideo.push(concept);
    });
  });
  return conceptsOfVideo;
}

/** How many of the video's concepts each genre's descriptive words contain. */
export function showMatch(conceptsOfVideo: string[], genres: GenreDescriptive[]): Matches {
  const matches: Matches = { oriental: 0, jazz: 0, rock: 0, folk: 0, ambient: 0 };
  conceptsOfVideo.forEach((concept) => {
    genres.forEach((genre) => {
      if (genre.descriptive.includes(concept)) matches[genre.name]++;
    });
  });
  return matches;
}

export const NO_MATCH = 'no match!!';

export function findBestMatch(matches: Matches): string {
  let bestMatch = '';
  let numberOfMatches = 0;
  for (const key in matches) {
    if (matches[key] > numberOfMatches) {
      bestMatch = key;
      numberOfMatches = matches[key];
    }
  }
  return bestMatch || NO_MATCH;
}

/** The genre an analysis points to, by the team's 2018 matching rules. */
export const genreOf = (analysis: AnalyzeResponse) =>
  findBestMatch(showMatch(reduceAPIresponseToOneArray(analysis), GenreToDescriptive));

/** The concepts that matched the chosen genre's words, for "why this genre". */
export function matchedWords(analysis: AnalyzeResponse, genre: string): string[] {
  const words = GenreToDescriptive.find((g) => g.name === genre)?.descriptive ?? '';
  return reduceAPIresponseToOneArray(analysis).filter((c) => words.includes(c));
}
