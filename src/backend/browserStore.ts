import { defineModel, type SchemaDef } from './db/model';
import { idbStore, memoryStore } from './db/stores';
import type { ModelLike, Store } from './db/types';

/** The project's IndexedDB database (an in-memory one where IndexedDB doesn't exist, e.g. some private modes). */
export function projectStore(slug: string, collections: string[]): Store {
  return typeof indexedDB === 'undefined' ? memoryStore() : idbStore(`campfire-${slug}`, collections);
}

/** Defines models for a set of `name -> schema definition` on a store. */
export function defineModels<D extends Record<string, SchemaDef>>(store: Store, defs: D) {
  const out: Record<string, ModelLike<never>> = {};
  for (const [name, def] of Object.entries(defs)) out[name] = defineModel(name, def, store) as ModelLike<never>;
  return out;
}
