import { defineModels, projectStore } from '../../../../backend/browserStore';
import type { ModelLike } from '../../../../backend/db/types';
import { createBackend } from './core';
import { threadSchemaDef, type IThread } from './schema';

const store = projectStore('anonymous-message-board', ['Thread']);
const { Thread } = defineModels(store, { Thread: threadSchemaDef });

export const backend = {
  ...createBackend({ Thread: Thread as unknown as ModelLike<IThread> }),
  reset: () => store.clearAll(),
};
