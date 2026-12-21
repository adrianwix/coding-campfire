/** The part of a Mongoose model the backends' handlers use; implemented by Mongoose models (Node) and by `defineModel` (browser). */
export type Projection = string | Record<string, 0 | 1 | boolean | { $slice: number } | undefined>;

export interface FindOptions {
  limit?: number;
  sort?: Record<string, 1 | -1>;
}

export type Filter = Record<string, unknown>;

export interface UpdateResult {
  acknowledged: boolean;
  matchedCount: number;
  modifiedCount: number;
  upsertedId: null;
  upsertedCount: number;
}

export interface DocMethods<T> {
  _id: unknown;
  save(): Promise<this>;
  toObject(): T & { _id: unknown };
  set(path: string, value: unknown): this;
}

export type Doc<T> = T & DocMethods<T>;

export interface ModelLike<T> {
  new (data?: Partial<T>): Doc<T>;
  find(filter?: Filter, projection?: Projection | null, options?: FindOptions): PromiseLike<Doc<T>[]>;
  findOne(filter?: Filter, projection?: Projection | null): PromiseLike<Doc<T> | null>;
  findById(id: unknown, projection?: Projection | null): PromiseLike<Doc<T> | null>;
  create(data: Partial<T>): Promise<Doc<T>>;
  insertMany(data: Partial<T>[]): PromiseLike<unknown>;
  exists(filter: Filter): PromiseLike<unknown>;
  updateOne(filter: Filter, update: { $set: Record<string, unknown> }): PromiseLike<UpdateResult>;
  deleteOne(filter: Filter): PromiseLike<unknown>;
  deleteMany(filter: Filter): PromiseLike<unknown>;
  countDocuments(filter?: Filter): PromiseLike<number>;
}

/** Raw document storage of one collection. */
export interface Driver {
  getAll(): Promise<Record<string, unknown>[]>;
  put(doc: Record<string, unknown>): Promise<void>;
  remove(id: string): Promise<void>;
  clear(): Promise<void>;
}

export interface Store {
  driver(collection: string): Driver;
  /** Deletes every document of every collection. */
  clearAll(): Promise<void>;
}
