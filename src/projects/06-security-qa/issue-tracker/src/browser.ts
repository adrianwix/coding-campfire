import { defineModels, projectStore } from '../../../../backend/browserStore';
import type { ModelLike } from '../../../../backend/db/types';
import { createBackend } from './core';
import { projectSchemaDef, type IProject } from './schema';

const store = projectStore('issue-tracker', ['Project']);
const { Project } = defineModels(store, { Project: projectSchemaDef });

export const backend = { ...createBackend(Project as unknown as ModelLike<IProject>), reset: () => store.clearAll() };
