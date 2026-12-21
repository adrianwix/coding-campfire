import { defineModels, projectStore } from '../../../../backend/browserStore';
import type { ModelLike } from '../../../../backend/db/types';
import { createBackend, fetchLivePrice } from './core';
import { stockSchemaDef, type IStock } from './schema';

const store = projectStore('stock-price-checker', ['Stock']);
const { Stock } = defineModels(store, { Stock: stockSchemaDef });

export const backend = {
  ...createBackend({ Stock: Stock as unknown as ModelLike<IStock>, fetchPrice: symbol => fetchLivePrice(symbol) }),
  reset: () => store.clearAll(),
};
