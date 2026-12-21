import { defineModels, projectStore } from '../../../../backend/browserStore';
import type { ModelLike } from '../../../../backend/db/types';
import { json } from '../../../../backend/types';
import { createBackend } from './core';
import { threadSchemaDef, type IThread } from './schema';

const store = projectStore('anonymous-message-board', ['Thread']);
const { Thread } = defineModels(store, { Thread: threadSchemaDef });

export const backend = {
  // The React page reads the new thread; the Node server redirects its HTML page instead.
  ...createBackend({ Thread: Thread as unknown as ModelLike<IThread>, created: (_board, thread) => json(thread) }),
  reset: () => store.clearAll(),
};
