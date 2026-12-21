import { defineModels, projectStore } from '../../../../backend/browserStore';
import type { ModelLike } from '../../../../backend/db/types';
import { createBackend } from './core';
import { bookSchemaDef, type IBook } from './schema';

const store = projectStore('personal-library', ['Book']);
const { Book } = defineModels(store, { Book: bookSchemaDef });

export const backend = { ...createBackend(Book as unknown as ModelLike<IBook>), reset: () => store.clearAll() };
