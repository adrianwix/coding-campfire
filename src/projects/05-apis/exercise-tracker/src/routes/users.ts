import { Router } from 'express';
import validator from 'validator';
import { isEmpty } from '../validation/isEmpty.js';
import { User, type IExercise } from '../models/User.js';

export const router = Router();

/** Stored dates are ISO strings, or epoch-millisecond strings when no date was supplied. */
const toTime = (value: string): number =>
  /^\d+$/.test(value) ? Number(value) : Date.parse(value);

const first = (value: unknown): string | undefined =>
  typeof value === 'string' ? value : undefined;

// Get all users
router.get('/users', async (_req, res) => {
  const users = await User.find({}, '-log');
  res.json(users);
});

router.get('/log', async (req, res) => {
  const userId = first(req.query.userId);
  const from = first(req.query.from);
  const to = first(req.query.to);
  const limit = first(req.query.limit);

  if (!userId) {
    res.status(404).json({ error: 'You must enter a valid user ID' });
    return;
  }

  const projection = isEmpty(limit) ? {} : { log: { $slice: Number(limit) } };

  if (!isEmpty(from) && !validator.isISO8601(from!)) {
    res.json({ error: 'From is a Invalid Date' });
    return;
  }

  if (!isEmpty(to) && !validator.isISO8601(to!)) {
    res.json({ error: 'To is a Invalid Date' });
    return;
  }

  const user = await User.findById(userId, projection);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  const fromTime = from ? Date.parse(from) : undefined;
  const toTimeLimit = to ? Date.parse(to) : undefined;
  if (fromTime !== undefined || toTimeLimit !== undefined) {
    const filtered = user.log.filter((entry) => {
      const t = toTime(entry.date ?? '');
      return (
        (fromTime === undefined || t >= fromTime) &&
        (toTimeLimit === undefined || t <= toTimeLimit)
      );
    });
    user.set('log', filtered);
  }
  user.count = user.log.length;
  res.json(user);
});

// Create new user
router.post('/new-user', async (req, res) => {
  const user = await User.create({ username: req.body?.username });
  res.json({ _id: user._id, username: user.username });
});

router.post('/add', async (req, res) => {
  const { userId, description, duration, date } = req.body ?? {};

  if (isEmpty(userId) || isEmpty(description) || isEmpty(duration)) {
    res.status(404).json({
      error: 'userId, description and duration must be filled',
    });
    return;
  }

  const newExercise: IExercise = { description, duration };

  // If the date is submitted, validate it
  if (!isEmpty(date)) {
    if (typeof date !== 'string' || !validator.isISO8601(date)) {
      res.status(404).send({ error: 'Invalidad date' });
      return;
    }
    newExercise.date = date;
  }

  const user = await User.findById(userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  user.log.unshift(newExercise);
  await user.save();
  res.json(user);
});
