import type { AnalyzeResponse } from '../shared/types';
import recorded from './recorded-analyses.json';

// Demo clips from the 2018 hackathon, served by this app so their frames can be read.
const demoVideos = import.meta.glob<string>('../../demo-videos/*.mp4', {
  eager: true,
  query: '?url',
  import: 'default',
});

export interface Clip {
  /** File name in demo-videos/, the key recorded analyses use. */
  file: string;
  /** Key into clipArt. */
  id: 'dunes' | 'istanbul' | 'coffee' | 'traffic';
  name: string;
  /** What is in it, in a few words. */
  scene: string;
  /** Running time as m:ss (ffprobe). */
  length: string;
  url: string;
}

const CLIPS: Omit<Clip, 'url'>[] = [
  { file: 'Dunes1.mp4', id: 'dunes', name: 'Dunes', scene: 'Wind over sand dunes', length: '0:07' },
  { file: 'Istanbul.mp4', id: 'istanbul', name: 'Istanbul', scene: 'A mosque, ferries on the water', length: '0:09' },
  { file: 'coffe.mp4', id: 'coffee', name: 'Coffee', scene: 'A steaming cup on coffee beans', length: '0:10' },
  { file: 'traffic.mp4', id: 'traffic', name: 'Traffic', scene: 'A long street of traffic', length: '0:46' },
];

export const DEMO_CLIPS: Clip[] = CLIPS.map((c) => ({
  ...c,
  url: new URL(demoVideos[`../../demo-videos/${c.file}`], window.location.href).href,
}));

export interface RecordedAnalysis extends AnalyzeResponse {
  video: string;
  model: string;
  recordedAt: string;
}

/** Saved Claude analyses of the demo clips. None exist yet, and none are made up. */
export const RECORDED = recorded.analyses as RecordedAnalysis[];

export const recordedFor = (file: string) => RECORDED.find((r) => r.video === file);
