import isISO8601 from 'validator/lib/isISO8601';
import { get, json, post, text, type ApiResponse, type Backend } from '../../../../backend/types';
import type { ModelLike } from '../../../../backend/db/types';
import { isEmpty } from './isEmpty';
import type { IExercise, IUser } from './schema';

/** Stored dates are ISO strings, or epoch-millisecond strings when no date was supplied. */
const toTime = (value: string): number => (/^\d+$/.test(value) ? Number(value) : Date.parse(value));

const first = (value: unknown): string | undefined => (typeof value === 'string' ? value : undefined);

interface HttpError {
  status?: number;
  message?: string;
  errors?: Record<string, { message: string }>;
}

/** Same mapping as the Express error middleware of the Node app. */
export function errorResponse(err: unknown): ApiResponse {
  const e = err as HttpError;
  if (e.errors) {
    // validation error: report the first message
    return text(e.errors[Object.keys(e.errors)[0]].message, 400);
  }
  return text(e.message || 'Internal Server Error', e.status ?? 500);
}

export function createBackend(User: ModelLike<IUser>): Backend {
  return {
    notFound: 'not found',
    onError: errorResponse,
    routes: [
      // Get all users
      get('/api/exercise/users', async () => json(await User.find({}, '-log'))),

      get('/api/exercise/log', async req => {
        const userId = first(req.query.userId);
        const from = first(req.query.from);
        const to = first(req.query.to);
        const limit = first(req.query.limit);

        if (!userId) return json({ error: 'You must enter a valid user ID' }, 404);

        const projection = isEmpty(limit) ? {} : { log: { $slice: Number(limit) } };

        if (!isEmpty(from) && !isISO8601(from!)) return json({ error: 'From is a Invalid Date' });
        if (!isEmpty(to) && !isISO8601(to!)) return json({ error: 'To is a Invalid Date' });

        const user = await User.findById(userId, projection);
        if (!user) return json({ error: 'User not found' }, 404);

        const fromTime = from ? Date.parse(from) : undefined;
        const toTimeLimit = to ? Date.parse(to) : undefined;
        if (fromTime !== undefined || toTimeLimit !== undefined) {
          const filtered = user.log.filter(entry => {
            const t = toTime(entry.date ?? '');
            return (fromTime === undefined || t >= fromTime) && (toTimeLimit === undefined || t <= toTimeLimit);
          });
          user.set('log', filtered);
        }
        user.count = user.log.length;
        return json(user);
      }),

      // Create new user
      post('/api/exercise/new-user', async req => {
        const user = await User.create({ username: req.body?.username });
        return json({ _id: user._id, username: user.username });
      }),

      post('/api/exercise/add', async req => {
        const { userId, description, duration, date } = req.body ?? {};

        if (isEmpty(userId) || isEmpty(description) || isEmpty(duration)) {
          return json({ error: 'userId, description and duration must be filled' }, 404);
        }

        const newExercise: IExercise = { description, duration };

        // If the date is submitted, validate it
        if (!isEmpty(date)) {
          if (typeof date !== 'string' || !isISO8601(date)) return json({ error: 'Invalidad date' }, 404);
          newExercise.date = date;
        }

        const user = await User.findById(userId);
        if (!user) return json({ error: 'User not found' }, 404);
        user.log.unshift(newExercise);
        await user.save();
        return json(user);
      }),
    ],
  };
}
