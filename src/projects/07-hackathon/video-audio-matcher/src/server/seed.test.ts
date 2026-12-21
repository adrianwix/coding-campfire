import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { defineModel } from '../../../../../backend/db/model';
import { idbStore } from '../../../../../backend/db/stores';
import type { ModelLike } from '../../../../../backend/db/types';
import { genreSchemaDef, songSchemaDef, type IGenre, type ISong } from './schema';
import { seed } from './seed';

/** One "context" (service worker, tab): its own store and models over a shared IndexedDB database. */
function context(idb: IDBFactory) {
  const store = idbStore('seed-race', ['Genre', 'Song'], idb);
  return {
    Genre: defineModel<IGenre>('Genre', genreSchemaDef, store) as ModelLike<IGenre>,
    Song: defineModel<ISong>('Song', songSchemaDef, store) as ModelLike<ISong>,
  };
}

describe('seed', () => {
  it('does not duplicate genres or songs when independent contexts seed concurrently', async () => {
    const idb = new IDBFactory();
    const contexts = [context(idb), context(idb), context(idb)];
    await Promise.all(contexts.map(c => seed(c.Genre, c.Song)));
    const check = context(idb);
    const names = (await check.Genre.find()).map(g => g.name);
    expect(names).toEqual(['oriental', 'jazz', 'rock', 'folk', 'ambient']);
    expect(await check.Song.countDocuments()).toBe(4);
  });

  it('is a no-op the second time', async () => {
    const c = context(new IDBFactory());
    expect(await seed(c.Genre, c.Song)).toBe(true);
    expect(await seed(c.Genre, c.Song)).toBe(false);
    expect(await c.Genre.countDocuments()).toBe(5);
  });
});
