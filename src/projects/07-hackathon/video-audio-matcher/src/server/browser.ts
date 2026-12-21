import { defineModels, projectStore } from '../../../../../backend/browserStore';
import type { ModelLike } from '../../../../../backend/db/types';
import { createBackend } from './core';
import { genreSchemaDef, songSchemaDef, type IGenre, type ISong } from './schema';
import { seed } from './seed';

const store = projectStore('video-audio-matcher', ['Genre', 'Song']);
const models = defineModels(store, { Genre: genreSchemaDef, Song: songSchemaDef });
const Genre = models.Genre as unknown as ModelLike<IGenre>;
const Song = models.Song as unknown as ModelLike<ISong>;

/** The genres and placeholder songs are seeded into the visitor's own database on first use. */
export const backend = {
  ...createBackend({ Genre, Song }),
  init: async () => void (await seed(Genre, Song)),
  reset: async () => {
    await store.clearAll();
    await seed(Genre, Song);
  },
};
