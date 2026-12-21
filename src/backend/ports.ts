/** Default port of each project's Node server (`npm run api -- <slug>`). Dependency-free: vite.config.ts reads it. */
export const nodePorts: Record<string, number> = {
  'timestamp-microservice': 3051,
  'request-header-parser-microservice': 3052,
  'url-shortener-microservice': 3053,
  'exercise-tracker': 3054,
  'file-metadata-microservice': 3055,
  'metric-imperial-converter': 3061,
  'issue-tracker': 3062,
  'personal-library': 3063,
  'stock-price-checker': 3064,
  'anonymous-message-board': 3065,
  'video-audio-matcher': 3070,
};
