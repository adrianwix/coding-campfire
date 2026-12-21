import type { Driver, Store } from './types';

/** In-memory store, for tests and for the page when IndexedDB is unavailable. */
export function memoryStore(): Store {
  const collections = new Map<string, Map<string, Record<string, unknown>>>();
  const get = (name: string) => {
    let c = collections.get(name);
    if (!c) collections.set(name, (c = new Map()));
    return c;
  };
  return {
    driver(name): Driver {
      const c = get(name);
      return {
        getAll: async () => [...c.values()].map(d => structuredClone(d)),
        put: async doc => void c.set(String(doc._id), structuredClone(doc)),
        remove: async id => void c.delete(id),
        clear: async () => c.clear(),
      };
    },
    clearAll: async () => collections.forEach(c => c.clear()),
  };
}

const done = <T>(req: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

const txDone = (tx: IDBTransaction) =>
  new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });

/** IndexedDB store: one database per project, one object store per collection, documents keyed by `_id`. */
export function idbStore(dbName: string, collections: string[], idb: IDBFactory = indexedDB): Store {
  let opened: Promise<IDBDatabase> | undefined;
  const open = () =>
    (opened ??= new Promise<IDBDatabase>((resolve, reject) => {
      const req = idb.open(dbName, 1);
      req.onupgradeneeded = () => {
        for (const name of collections) {
          if (!req.result.objectStoreNames.contains(name)) req.result.createObjectStore(name, { keyPath: '_id' });
        }
      };
      req.onsuccess = () => {
        // Let another tab or a reset delete the database.
        req.result.onversionchange = () => {
          req.result.close();
          opened = undefined;
        };
        resolve(req.result);
      };
      req.onerror = () => reject(req.error);
    }));

  async function run<T>(names: string[], mode: IDBTransactionMode, fn: (tx: IDBTransaction) => Promise<T> | T): Promise<T> {
    const db = await open();
    const tx = db.transaction(names, mode);
    const finished = txDone(tx);
    const result = await fn(tx);
    await finished;
    return result;
  }

  return {
    driver(name): Driver {
      return {
        getAll: () => run([name], 'readonly', tx => done(tx.objectStore(name).getAll())),
        put: doc => run([name], 'readwrite', tx => void tx.objectStore(name).put(doc)),
        remove: id => run([name], 'readwrite', tx => void tx.objectStore(name).delete(id)),
        clear: () => run([name], 'readwrite', tx => void tx.objectStore(name).clear()),
      };
    },
    clearAll: () => run(collections, 'readwrite', tx => void collections.forEach(n => tx.objectStore(n).clear())),
  };
}
