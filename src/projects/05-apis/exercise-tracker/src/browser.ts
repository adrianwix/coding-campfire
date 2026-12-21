import { defineModels, projectStore } from '../../../../backend/browserStore';
import type { ModelLike } from '../../../../backend/db/types';
import { createBackend } from './core';
import { userSchemaDef, type IUser } from './schema';

const store = projectStore('exercise-tracker', ['User']);
const { User } = defineModels(store, { User: userSchemaDef });

export const backend = { ...createBackend(User as unknown as ModelLike<IUser>), reset: () => store.clearAll() };
