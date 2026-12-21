// Every in-browser backend, by project slug. Bundled into the service worker (and loaded lazily by the page
// for the in-page fallback).
import type { Backend } from './types';
import { backend as timestamp } from '../projects/05-apis/timestamp-microservice/src/browser';
import { backend as requestHeaderParser } from '../projects/05-apis/request-header-parser-microservice/src/browser';
import { backend as urlShortener } from '../projects/05-apis/url-shortener-microservice/src/browser';
import { backend as exerciseTracker } from '../projects/05-apis/exercise-tracker/src/browser';
import { backend as fileMetadata } from '../projects/05-apis/file-metadata-microservice/src/browser';
import { backend as metricImperialConverter } from '../projects/06-security-qa/metric-imperial-converter/src/browser';
import { backend as issueTracker } from '../projects/06-security-qa/issue-tracker/src/browser';
import { backend as personalLibrary } from '../projects/06-security-qa/personal-library/src/browser';
import { backend as stockPriceChecker } from '../projects/06-security-qa/stock-price-checker/src/browser';
import { backend as anonymousMessageBoard } from '../projects/06-security-qa/anonymous-message-board/src/browser';
import { backend as videoAudioMatcher } from '../projects/07-hackathon/video-audio-matcher/src/server/browser';

export const backends: Record<string, Backend> = {
  'timestamp-microservice': timestamp,
  'request-header-parser-microservice': requestHeaderParser,
  'url-shortener-microservice': urlShortener,
  'exercise-tracker': exerciseTracker,
  'file-metadata-microservice': fileMetadata,
  'metric-imperial-converter': metricImperialConverter,
  'issue-tracker': issueTracker,
  'personal-library': personalLibrary,
  'stock-price-checker': stockPriceChecker,
  'anonymous-message-board': anonymousMessageBoard,
  'video-audio-matcher': videoAudioMatcher,
};

/** Splits `<prefix>/<slug>/<project path>` (prefix = `<scope>_api`) into slug and project path. */
export function parseApiPath(pathname: string, apiRoot: string): { slug: string; subPath: string } | undefined {
  if (!pathname.startsWith(apiRoot + '/')) return undefined;
  const rest = pathname.slice(apiRoot.length + 1);
  const slash = rest.indexOf('/');
  const slug = slash === -1 ? rest : rest.slice(0, slash);
  if (!(slug in backends)) return undefined;
  return { slug, subPath: slash === -1 ? '/' : rest.slice(slash) };
}
