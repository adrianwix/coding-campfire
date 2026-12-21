import type { Express, Response } from 'express';
import { Thread } from '../models/Thread.js';

const hidden = {
  delete_password: 0,
  reported: 0,
  'replies.delete_password': 0,
  'replies.reported': 0
};

function fail(res: Response, error: unknown) {
  return res.status(404).json({ error: error instanceof Error ? error.message : String(error) });
}

export default function apiRoutes(app: Express): void {
  app
    .route('/api/threads/:board')
    .get(async (req, res) => {
      const threads = await Thread.find({ board: req.params.board }, hidden, {
        limit: 10,
        sort: { created_on: -1, 'replies.created_on': -1 }
      });
      const threadsFiltered = threads.map(thread => ({
        ...thread.toObject(),
        replycount: thread.replies.length,
        replies: thread.replies.slice(0, 3)
      }));
      return res.json(threadsFiltered);
    })
    .post(async (req, res) => {
      const { text, delete_password } = req.body;
      const board = req.body.board ? req.body.board : req.params.board;
      let updatedThread;
      try {
        updatedThread = await new Thread({ board, text, delete_password }).save();
      } catch (err) {
        return fail(res, err);
      }
      if (process.env.NODE_ENV === 'test') {
        return res.json(updatedThread);
      }
      return res.redirect('/b/general/');
    })
    .put(async (req, res) => {
      const { report_id } = req.body;
      // updateOne() returns the information about the operation
      await Thread.updateOne({ _id: report_id }, { $set: { reported: true } });
      return res.send('success');
    })
    .delete(async (req, res) => {
      const { thread_id, delete_password } = req.body;
      try {
        const thread = await Thread.findById(thread_id);
        if (!thread) return res.status(404).json({ error: 'Thread not found' });
        if (thread.delete_password === delete_password) {
          await Thread.updateOne({ _id: thread_id }, { $set: { text: '[deleted]' } });
          return res.send('success');
        }
        return res.status(404).json({ error: 'Invalid Password' });
      } catch (err) {
        return fail(res, err);
      }
    });

  app
    .route('/api/replies/:board')
    .get(async (req, res) => {
      const thread_id = req.query.thread_id as string | undefined;
      const thread = await Thread.findById(thread_id, hidden);
      return res.json(thread);
    })
    .post(async (req, res) => {
      const { text, delete_password, thread_id } = req.body;
      try {
        const thread = await Thread.findById(thread_id);
        if (!thread) return res.status(404).json({ error: 'Thread not found' });
        thread.replies.unshift({ text, delete_password } as (typeof thread.replies)[number]);
        thread.bumped_on = new Date();
        return res.json(await thread.save());
      } catch (err) {
        return fail(res, err);
      }
    })
    .put(async (req, res) => {
      const { thread_id, reply_id } = req.body;
      try {
        const thread = await Thread.findById(thread_id);
        if (!thread) return res.status(404).json({ error: 'Thread not found' });
        const reply = thread.replies.find(r => String(r._id) === reply_id);
        if (!reply) return res.status(404).json({ error: 'Reply not found' });
        reply.reported = true;
        return res.json(await thread.save());
      } catch (err) {
        return fail(res, err);
      }
    })
    .delete(async (req, res) => {
      const { thread_id, reply_id, delete_password } = req.body;
      try {
        const thread = await Thread.findById(thread_id);
        if (!thread) return res.status(404).json({ error: 'Thread not found' });
        const reply = thread.replies.find(r => String(r._id) === reply_id);
        if (!reply) return res.status(404).json({ error: 'Reply not found' });
        if (reply.delete_password === delete_password) {
          reply.text = '[deleted]';
          return res.json(await thread.save());
        }
        return res.status(404).json({ error: 'Invalid Password' });
      } catch (err) {
        return fail(res, err);
      }
    });
}
