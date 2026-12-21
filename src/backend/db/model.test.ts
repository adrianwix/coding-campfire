import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { beforeEach, describe, expect, it } from 'vitest';
import { defineModel } from './model';
import { idbStore, memoryStore } from './stores';
import type { ModelLike, Store } from './types';

interface IBook {
  title: string;
  commentcount: number;
  comments: string[];
}
const bookDef = {
  title: { type: String, required: true },
  commentcount: { type: Number, default: 0 },
  comments: [String],
};

interface IProject {
  project: string;
  issues: { issue_title: string; open: boolean; updated_on?: Date }[];
}
const projectDef = {
  project: { type: String, required: true },
  issues: [
    {
      issue_title: { type: String, required: true },
      open: { type: Boolean, default: true },
      created_on: { type: Date, default: Date.now },
      updated_on: { type: Date, default: Date.now },
    },
  ],
};

const stores: [string, () => Store][] = [
  ['IndexedDB store', () => idbStore('test-' + Math.random(), ['Book', 'Project'], new IDBFactory())],
  ['memory store', () => memoryStore()],
];

describe.each(stores)('Mongoose-like models on the %s', (_name, makeStore) => {
  let store: Store;
  let Book: ModelLike<IBook>;
  let Project: ModelLike<IProject>;

  beforeEach(() => {
    store = makeStore();
    Book = defineModel<IBook>('Book', bookDef, store);
    Project = defineModel<IProject>('Project', projectDef, store);
  });

  it('saves a document with defaults and an ObjectId-like id, and reads it back', async () => {
    const saved = await new Book({ title: 'Dune' }).save();
    expect(String(saved._id)).toMatch(/^[0-9a-f]{24}$/);
    expect(saved.commentcount).toBe(0);
    const found = await Book.findOne({ _id: saved._id });
    expect(found?.title).toBe('Dune');
    expect((await Book.findById(String(saved._id)))?.comments).toEqual([]);
    expect(JSON.parse(JSON.stringify(found)).title).toBe('Dune');
  });

  it('persists changes made to a loaded document with save()', async () => {
    const book = await Book.create({ title: 'Dune' });
    const loaded = (await Book.findById(book._id))!;
    loaded.commentcount += 1;
    loaded.comments.unshift('great');
    await loaded.save();
    const again = (await Book.findById(book._id))!;
    expect(again.comments).toEqual(['great']);
    expect(again.commentcount).toBe(1);
  });

  it('counts, finds with $in, deletes one and many', async () => {
    await Book.insertMany([{ title: 'a' }, { title: 'b' }, { title: 'c' }]);
    expect(await Book.countDocuments({})).toBe(3);
    expect((await Book.find({ title: { $in: ['a', 'c'] } })).map(b => b.title).sort()).toEqual(['a', 'c']);
    await Book.deleteOne({ title: 'a' });
    expect(await Book.countDocuments()).toBe(2);
    await Book.deleteMany({});
    expect(await Book.countDocuments()).toBe(0);
    expect(await Book.exists({ title: 'b' })).toBeNull();
  });

  it('rejects a missing required field like Mongoose does', async () => {
    await expect(new Project({ project: 'p', issues: [{ open: true } as never] }).save()).rejects.toMatchObject({
      name: 'ValidationError',
      _message: 'Project validation failed',
    });
  });

  it('rejects a malformed id with a CastError', async () => {
    await expect(Book.findOne({ _id: '31253546235' })).rejects.toMatchObject({
      name: 'CastError',
      message: 'Cast to ObjectId failed for value "31253546235" (type string) at path "_id" for model "Book"',
    });
  });

  it('gives sub-documents ids and defaults, finds by sub-document id and updates with the positional operator', async () => {
    const project = await new Project({ project: 'p' }).save();
    const loaded = (await Project.findById(project._id))!;
    loaded.issues.unshift({ issue_title: 'first' } as never);
    loaded.issues.unshift({ issue_title: 'second' } as never);
    await loaded.save();
    const issueId = String(((await Project.findOne({ project: 'p' }))!.issues[1] as { _id?: unknown })._id);
    expect(issueId).toMatch(/^[0-9a-f]{24}$/);

    const res = await Project.updateOne(
      { project: 'p', 'issues._id': issueId },
      { $set: { 'issues.$.issue_title': 'changed', 'issues.$.open': 'false', 'issues.$.updated_on': Date.now() } },
    );
    expect(res).toMatchObject({ acknowledged: true, matchedCount: 1 });
    const after = (await Project.findOne({ 'issues._id': issueId }))!;
    expect(after.issues.map(i => i.issue_title)).toEqual(['second', 'changed']);
    expect(after.issues[1].open).toBe(false);
    expect(after.issues[1].updated_on).toBeInstanceOf(Date);
    expect(await Project.updateOne({ 'issues._id': '5ba2a982609fa316a069dc56' }, { $set: { 'issues.$.open': false } })).toMatchObject({ matchedCount: 0 });
  });

  it('projects fields (exclusion, nested exclusion, $slice), sorts and limits', async () => {
    for (const title of ['a', 'b', 'c']) {
      await new Project({ project: title, issues: [{ issue_title: '1' }, { issue_title: '2' }, { issue_title: '3' }] as never }).save();
    }
    const sliced = await Project.find({ project: 'a' }, { issues: { $slice: 2 } });
    expect(sliced[0].issues).toHaveLength(2);
    const slimmed = await Project.find({}, { project: 0, 'issues.open': 0 });
    expect(slimmed[0].project).toBeUndefined();
    expect(slimmed[0].issues[0].open).toBeUndefined();
    expect(slimmed[0].issues[0].issue_title).toBe('1');
    const sorted = await Project.find({}, null, { sort: { project: -1 }, limit: 2 });
    expect(sorted.map(p => p.project)).toEqual(['c', 'b']);
  });

  it('clearAll empties every collection', async () => {
    await Book.create({ title: 'x' });
    await Project.create({ project: 'p' });
    await store.clearAll();
    expect(await Book.countDocuments()).toBe(0);
    expect(await Project.countDocuments()).toBe(0);
  });
});

describe('IndexedDB store', () => {
  it('keeps data in the database across store instances', async () => {
    const idb = new IDBFactory();
    const first = defineModel<IBook>('Book', bookDef, idbStore('persist', ['Book'], idb));
    await first.create({ title: 'kept' });
    const second = defineModel<IBook>('Book', bookDef, idbStore('persist', ['Book'], idb));
    expect((await second.find()).map(b => b.title)).toEqual(['kept']);
  });
});
