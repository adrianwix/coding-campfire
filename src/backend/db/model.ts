// A small Mongoose-like model layer over a `Store` (IndexedDB in the browser). It covers what the
// backends use: schemas with defaults and required fields, arrays of sub-documents, find / findOne /
// findById / create / save / updateOne / deleteOne / deleteMany / countDocuments, projections and sort.
import type { Doc, Driver, Filter, FindOptions, ModelLike, Projection, Store, UpdateResult } from './types';

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any

// ---- schema ---------------------------------------------------------------------------------

type Ctor = StringConstructor | NumberConstructor | BooleanConstructor | DateConstructor;

/** The same schema definition objects the Mongoose models are built from. */
export type SchemaDef = Record<string, unknown>;

interface Field {
  /** Primitive type (for arrays: the element type), or undefined for sub-documents. */
  ctor?: Ctor;
  sub?: Schema;
  array: boolean;
  required: boolean;
  default?: unknown;
}
type Schema = Record<string, Field>;

const isCtor = (v: unknown): v is Ctor => v === String || v === Number || v === Boolean || v === Date;

function field(spec: Any): Field {
  if (isCtor(spec)) return { ctor: spec, array: false, required: false };
  if (Array.isArray(spec)) {
    const inner = spec[0];
    return isCtor(inner) ? { ctor: inner, array: true, required: false } : { sub: compile(inner), array: true, required: false };
  }
  if (spec && typeof spec === 'object' && 'type' in spec) {
    const inner = field(spec.type);
    return { ...inner, required: !!spec.required, default: spec.default };
  }
  return { sub: compile(spec), array: false, required: false };
}

export function compile(def: SchemaDef): Schema {
  const out: Schema = {};
  for (const [key, spec] of Object.entries(def)) out[key] = field(spec);
  return out;
}

// ---- ids and errors ---------------------------------------------------------------------------

const hex = (bytes: Uint8Array) => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');

/** A 24-character hex ObjectId: 4 bytes of seconds, 8 random bytes. */
export function newObjectId(): string {
  const time = Math.floor(Date.now() / 1000).toString(16).padStart(8, '0');
  return time + hex(crypto.getRandomValues(new Uint8Array(8)));
}

export const isObjectId = (v: unknown): boolean => typeof v === 'string' && /^[0-9a-f]{24}$/i.test(v);

/** An Error whose own fields, `message` included, survive JSON.stringify (as Mongoose's errors do). */
function jsonError(message: string, fields: Record<string, unknown>): Error {
  const err = new Error(message);
  Object.defineProperty(err, 'message', { value: message, enumerable: true, writable: true, configurable: true });
  return Object.assign(err, fields);
}

function castError(value: unknown, path: string, model: string): Error {
  const message = `Cast to ObjectId failed for value "${String(value)}" (type ${typeof value}) at path "${path}" for model "${model}"`;
  return jsonError(message, { name: 'CastError', kind: 'ObjectId', value, path });
}

function validationError(model: string, errors: Record<string, string>): Error {
  const detail = Object.entries(errors).map(([path, m]) => `${path}: ${m}`).join(', ');
  const message = `${model} validation failed: ${detail}`;
  return jsonError(message, {
    name: 'ValidationError',
    _message: `${model} validation failed`,
    errors: Object.fromEntries(
      Object.entries(errors).map(([path, m]) => [path, { name: 'ValidatorError', kind: 'required', path, message: m }]),
    ),
  });
}

// ---- casting and building documents ---------------------------------------------------------------

function castPrimitive(ctor: Ctor, v: unknown): unknown {
  if (v === undefined || v === null) return v;
  if (ctor === String) return String(v);
  if (ctor === Number) return Number(v);
  if (ctor === Boolean) return v === 'false' || v === '0' ? false : Boolean(v);
  return v instanceof Date ? v : new Date(v as string | number);
}

/** Applies defaults, casts values, assigns sub-document ids and collects `required` errors. */
function build(schema: Schema, data: Any, errors: Record<string, string>, prefix = ''): Any {
  const out: Any = {};
  out._id = data?._id ?? newObjectId();
  for (const [key, f] of Object.entries(schema)) {
    let value = data?.[key];
    if (value === undefined || value === null) {
      const d = f.default;
      value = typeof d === 'function' ? (d as () => unknown)() : d;
    }
    const path = prefix + key;
    if (f.array) {
      const list: Any[] = Array.isArray(value) ? value : [];
      out[key] = list.map((item, i) =>
        f.sub ? build(f.sub, item, errors, `${path}.${i}.`) : castPrimitive(f.ctor!, item),
      );
      if (value !== undefined && value !== null && !Array.isArray(value)) out[key] = [];
      continue;
    }
    if (f.sub) {
      out[key] = value === undefined ? undefined : build(f.sub, value, errors, `${path}.`);
      continue;
    }
    value = castPrimitive(f.ctor!, value);
    if (f.required && (value === undefined || value === null || value === '')) {
      errors[path] = `Path \`${key}\` is required.`;
    }
    if (value !== undefined) out[key] = value;
  }
  return out;
}

// ---- filters, projection, sort ----------------------------------------------------------------------

/** All values found at a dotted path, looking through arrays. */
function resolve(doc: Any, path: string): unknown[] {
  let current: unknown[] = [doc];
  for (const part of path.split('.')) {
    const next: unknown[] = [];
    for (const c of current) {
      if (Array.isArray(c)) {
        for (const item of c) if (item != null) next.push(item[part]);
      } else if (c != null) next.push((c as Any)[part]);
    }
    current = next;
  }
  return current.flatMap(v => (Array.isArray(v) ? [v, ...v] : [v]));
}

const same = (a: unknown, b: unknown): boolean => {
  if (a instanceof Date || b instanceof Date) return new Date(a as Any).getTime() === new Date(b as Any).getTime();
  return a === b || (a != null && b != null && typeof a !== 'object' && String(a) === String(b));
};

function matchCondition(values: unknown[], cond: unknown): boolean {
  if (cond instanceof RegExp) return values.some(v => typeof v === 'string' && cond.test(v));
  if (cond && typeof cond === 'object' && !(cond instanceof Date)) {
    return Object.entries(cond as Record<string, unknown>).every(([op, arg]) => {
      if (op === '$in') return values.some(v => (arg as unknown[]).some(a => same(v, a)));
      if (op === '$ne') return !values.some(v => same(v, arg));
      throw new Error(`Unsupported operator ${op}`);
    });
  }
  return values.some(v => same(v, cond));
}

function checkIds(filter: Filter, model: string): void {
  for (const [key, cond] of Object.entries(filter)) {
    if (key === '$and' || key === '$or') (cond as Filter[]).forEach(f => checkIds(f, model));
    else if ((key === '_id' || key.endsWith('._id')) && typeof cond === 'string' && !isObjectId(cond)) {
      throw castError(cond, key, model);
    }
  }
}

function matches(doc: Any, filter: Filter): boolean {
  return Object.entries(filter).every(([key, cond]) => {
    if (key === '$and') return (cond as Filter[]).every(f => matches(doc, f));
    if (key === '$or') return (cond as Filter[]).some(f => matches(doc, f));
    return matchCondition(resolve(doc, key), cond);
  });
}

function project(doc: Any, projection: Projection | null | undefined): Any {
  if (!projection) return doc;
  const spec: Record<string, Any> =
    typeof projection === 'string'
      ? Object.fromEntries(projection.split(/\s+/).filter(Boolean).map(k => (k.startsWith('-') ? [k.slice(1), 0] : [k, 1])))
      : projection;
  for (const [path, v] of Object.entries(spec)) {
    const parts = path.split('.');
    const apply = (target: Any, i: number): void => {
      if (target == null) return;
      if (Array.isArray(target)) return target.forEach(t => apply(t, i));
      if (i < parts.length - 1) return apply(target[parts[i]], i + 1);
      const key = parts[i];
      if (v === 0 || v === false) delete target[key];
      else if (v && typeof v === 'object' && '$slice' in v && Array.isArray(target[key])) {
        target[key] = v.$slice < 0 ? target[key].slice(v.$slice) : target[key].slice(0, v.$slice);
      }
    };
    apply(doc, 0);
  }
  return doc;
}

const rank = (v: unknown) => (v instanceof Date ? v.getTime() : v);

function sortValue(doc: Any, path: string, dir: 1 | -1): unknown {
  const values = resolve(doc, path).filter(v => v !== undefined && !Array.isArray(v)).map(rank) as Any[];
  if (!values.length) return undefined;
  return values.reduce((a, b) => ((dir === -1 ? b > a : b < a) ? b : a));
}

function sortDocs(docs: Any[], sort: Record<string, 1 | -1>): Any[] {
  const keys = Object.entries(sort);
  return docs
    .map((doc, index) => ({ doc, index, vals: keys.map(([k, d]) => sortValue(doc, k, d)) }))
    .sort((a, b) => {
      for (let i = 0; i < keys.length; i++) {
        const x = a.vals[i], y = b.vals[i];
        if (x === y) continue;
        if (x === undefined) return -keys[i][1];
        if (y === undefined) return keys[i][1];
        return (x! < y! ? -1 : 1) * keys[i][1];
      }
      return a.index - b.index;
    })
    .map(e => e.doc);
}

// ---- updates --------------------------------------------------------------------------------------

function applySet(schema: Schema, doc: Any, filter: Filter, set: Record<string, unknown>): void {
  const cast = (f: Field | undefined, v: unknown) => (f?.ctor && !f.array ? castPrimitive(f.ctor, v) : v);
  for (const [path, raw] of Object.entries(set)) {
    // `list.$.key`: the positional operator addresses the first element of `list` that the filter matched.
    const positional = /^([^.]+)\.\$\.(.+)$/.exec(path);
    if (!positional) {
      doc[path] = cast(schema[path], raw);
      continue;
    }
    const [, list, key] = positional;
    const sub: Filter = {};
    for (const [k, c] of Object.entries(filter)) if (k.startsWith(list + '.')) sub[k.slice(list.length + 1)] = c;
    const element = ((doc[list] ?? []) as Any[]).find(e => matches(e, sub));
    if (element) element[key] = cast(schema[list]?.sub?.[key], raw);
  }
}

// ---- the model ------------------------------------------------------------------------------------

export function defineModel<T>(name: string, def: SchemaDef, store: Store): ModelLike<T> {
  const schema = compile(def);
  const driver: Driver = store.driver(name);

  const toPlain = (doc: Any): Any => structuredClone(Object.assign({}, doc));

  class Model {
    [key: string]: Any;
    constructor(data: Partial<T> = {}) {
      const errors: Record<string, string> = {};
      const built = build(schema, data, errors);
      Object.assign(this, built);
      // Required checks run on save(), as in Mongoose.
    }
    async save(): Promise<this> {
      const errors: Record<string, string> = {};
      // Re-normalise: arrays of sub-documents get ids and defaults for elements pushed by the caller.
      const built = build(schema, this, errors);
      if (Object.keys(errors).length) throw validationError(name, errors);
      for (const [key, f] of Object.entries(schema)) {
        if (f.array && Array.isArray(this[key])) (this[key] as Any[]).splice(0, this[key].length, ...built[key]);
        else if (key in built) this[key] = built[key];
      }
      await driver.put(toPlain(this));
      return this;
    }
    toObject(): Any {
      return toPlain(this);
    }
    toJSON(): Any {
      return toPlain(this);
    }
    set(path: string, value: unknown): this {
      this[path] = value;
      return this;
    }
  }

  const hydrate = (raw: Record<string, unknown>): Any => Object.assign(Object.create(Model.prototype), raw);

  async function all(filter: Filter = {}): Promise<Any[]> {
    checkIds(filter, name);
    return (await driver.getAll()).filter(d => matches(d, filter));
  }

  const statics = {
    async find(filter: Filter = {}, projection?: Projection | null, options: FindOptions = {}) {
      let docs = await all(filter);
      if (options.sort) docs = sortDocs(docs, options.sort);
      if (options.limit !== undefined) docs = docs.slice(0, options.limit);
      return docs.map(d => hydrate(project(d, projection)));
    },
    async findOne(filter: Filter = {}, projection?: Projection | null) {
      const [doc] = await all(filter);
      return doc ? hydrate(project(doc, projection)) : null;
    },
    async findById(id: unknown, projection?: Projection | null) {
      if (id === undefined || id === null) return null;
      return statics.findOne({ _id: id }, projection);
    },
    async create(data: Partial<T>) {
      return new Model(data).save();
    },
    async insertMany(list: Partial<T>[]) {
      return Promise.all(list.map(d => new Model(d).save()));
    },
    async exists(filter: Filter) {
      const [doc] = await all(filter);
      return doc ? { _id: doc._id } : null;
    },
    async updateOne(filter: Filter, update: { $set: Record<string, unknown> }): Promise<UpdateResult> {
      const [doc] = await all(filter);
      if (doc) {
        applySet(schema, doc, filter, update.$set);
        await driver.put(doc);
      }
      return {
        acknowledged: true,
        matchedCount: doc ? 1 : 0,
        modifiedCount: doc ? 1 : 0,
        upsertedId: null,
        upsertedCount: 0,
      };
    },
    async deleteOne(filter: Filter) {
      const [doc] = await all(filter);
      if (doc) await driver.remove(String(doc._id));
      return { acknowledged: true, deletedCount: doc ? 1 : 0 };
    },
    async deleteMany(filter: Filter) {
      const docs = await all(filter);
      await Promise.all(docs.map(d => driver.remove(String(d._id))));
      return { acknowledged: true, deletedCount: docs.length };
    },
    async countDocuments(filter: Filter = {}) {
      return (await all(filter)).length;
    },
  };
  Object.assign(Model, statics);
  Object.defineProperty(Model, 'name', { value: name });
  return Model as unknown as ModelLike<T>;
}

export type { Doc };
