import { del, get, json, post, put, text, type ApiResponse, type Backend } from '../../../../backend/types';
import type { Doc, ModelLike } from '../../../../backend/db/types';
import type { IReply, IThread } from './schema';
import { hashPassword, verifyPassword } from './password';

const hidden = {
  delete_password: 0,
  reported: 0,
  'replies.delete_password': 0,
  'replies.reported': 0,
} as const;

/** Hash a non-empty password; anything else becomes undefined so the schema's `required` rejects it. */
const stored = async (password: unknown): Promise<string | undefined> =>
  typeof password === 'string' && password !== '' ? hashPassword(password) : undefined;

/** A thread as the API shows it: no delete_password nor reported flag, on the thread or any reply. */
function visible(thread: Doc<IThread>) {
  const { delete_password: _p, reported: _r, ...rest } = thread.toObject() as unknown as IThread & Record<string, unknown>;
  return {
    ...rest,
    replies: rest.replies.map(({ delete_password: _rp, reported: _rr, ...reply }) => reply),
  };
}

function fail(error: unknown): ApiResponse {
  return json({ error: error instanceof Error ? error.message : String(error) }, 404);
}

export interface Deps {
  Thread: ModelLike<IThread>;
}

export function createBackend({ Thread }: Deps): Backend {
  return {
    routes: [
      get('/api/threads/:board', async req => {
        const threads = await Thread.find({ board: req.params.board }, hidden, {
          limit: 10,
          // The 10 most recently bumped threads (a new reply bumps a thread), as freeCodeCamp's spec asks.
          sort: { bumped_on: -1, 'replies.created_on': -1 },
        });
        return json(
          threads.map(thread => ({
            ...thread.toObject(),
            replycount: thread.replies.length,
            replies: thread.replies.slice(0, 3),
          })),
        );
      }),

      post('/api/threads/:board', async req => {
        const { text, delete_password } = req.body;
        const board = req.body.board ? req.body.board : req.params.board;
        let thread: Doc<IThread>;
        try {
          thread = await new Thread({ board, text, delete_password: await stored(delete_password) }).save();
        } catch (err) {
          return fail(err);
        }
        return json(visible(thread));
      }),

      put('/api/threads/:board', async req => {
        const { report_id } = req.body;
        // updateOne() returns the information about the operation
        await Thread.updateOne({ _id: report_id }, { $set: { reported: true } });
        return text('success');
      }),

      del('/api/threads/:board', async req => {
        const { thread_id, delete_password } = req.body;
        try {
          const thread = await Thread.findById(thread_id);
          if (!thread) return json({ error: 'Thread not found' }, 404);
          if (await verifyPassword(delete_password, thread.delete_password)) {
            await Thread.updateOne({ _id: thread_id }, { $set: { text: '[deleted]' } });
            return text('success');
          }
          return json({ error: 'Invalid Password' }, 404);
        } catch (err) {
          return fail(err);
        }
      }),

      get('/api/replies/:board', async req => {
        const thread_id = req.query.thread_id as string | undefined;
        return json(await Thread.findById(thread_id, hidden));
      }),

      post('/api/replies/:board', async req => {
        const { text, delete_password, thread_id } = req.body;
        try {
          const thread = await Thread.findById(thread_id);
          if (!thread) return json({ error: 'Thread not found' }, 404);
          thread.replies.unshift({ text, delete_password: await stored(delete_password) } as IReply);
          thread.bumped_on = new Date();
          return json(visible(await thread.save()));
        } catch (err) {
          return fail(err);
        }
      }),

      put('/api/replies/:board', async req => {
        const { thread_id, reply_id } = req.body;
        try {
          const thread = await Thread.findById(thread_id);
          if (!thread) return json({ error: 'Thread not found' }, 404);
          const reply = thread.replies.find(r => String(r._id) === reply_id);
          if (!reply) return json({ error: 'Reply not found' }, 404);
          reply.reported = true;
          return json(visible(await thread.save()));
        } catch (err) {
          return fail(err);
        }
      }),

      del('/api/replies/:board', async req => {
        const { thread_id, reply_id, delete_password } = req.body;
        try {
          const thread = await Thread.findById(thread_id);
          if (!thread) return json({ error: 'Thread not found' }, 404);
          const reply = thread.replies.find(r => String(r._id) === reply_id);
          if (!reply) return json({ error: 'Reply not found' }, 404);
          if (await verifyPassword(delete_password, reply.delete_password)) {
            reply.text = '[deleted]';
            return json(visible(await thread.save()));
          }
          return json({ error: 'Invalid Password' }, 404);
        } catch (err) {
          return fail(err);
        }
      }),
    ],
  };
}
