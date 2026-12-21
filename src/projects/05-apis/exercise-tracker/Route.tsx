import { useState } from 'react';
import { apiJson } from '../../../backend/client';
import { ApiPage, Result, formInit, submitted } from '../../../backend/ui';

const SLUG = 'exercise-tracker';

export default function ExerciseTracker() {
  const [result, setResult] = useState<unknown>();
  const call = async (path: string, init?: RequestInit) => {
    const res = await apiJson(SLUG, path, init);
    setResult(res.body);
  };
  return (
    <ApiPage slug={SLUG} title="Exercise Tracker" dir="src/projects/05-apis/exercise-tracker" data>
      <form id="new-user" onSubmit={e => void call('/api/exercise/new-user', formInit('POST', submitted(e)))}>
        <h3>Create a New User</h3>
        <p><code>POST /api/exercise/new-user</code></p>
        <input id="uname" type="text" name="username" placeholder="username" />
        <input type="submit" value="Submit" />
      </form>
      <form id="add-exercise" onSubmit={e => void call('/api/exercise/add', formInit('POST', submitted(e)))}>
        <h3>Add exercises</h3>
        <p><code>POST /api/exercise/add</code></p>
        <input id="uid" type="text" name="userId" placeholder="userId*" />
        <input id="desc" type="text" name="description" placeholder="description*" />
        <input id="dur" type="text" name="duration" placeholder="duration* (mins.)" />
        <input id="dat" type="text" name="date" placeholder="date (yyyy-mm-dd)" />
        <input type="submit" value="Submit" />
      </form>
      <form
        id="get-log"
        onSubmit={e => {
          const q = new URLSearchParams(Object.entries(submitted(e)).filter(([, v]) => v !== ''));
          void call(`/api/exercise/log?${q}`);
        }}
      >
        <h3>Get a user's exercise log</h3>
        <p><code>GET /api/exercise/log?{'{userId}'}[&amp;from][&amp;to][&amp;limit]</code></p>
        <input id="log-uid" type="text" name="userId" placeholder="userId*" />
        <input id="log-from" type="text" name="from" placeholder="from (yyyy-mm-dd)" />
        <input id="log-to" type="text" name="to" placeholder="to (yyyy-mm-dd)" />
        <input id="log-limit" type="text" name="limit" placeholder="limit" />
        <input type="submit" value="Submit" />
      </form>
      <button type="button" id="list-users" onClick={() => void call('/api/exercise/users')}>
        GET /api/exercise/users
      </button>
      <p><strong>{'{ }'}</strong> = required, <strong>[ ]</strong> = optional. <strong>from, to</strong> = dates (yyyy-mm-dd); <strong>limit</strong> = number</p>
      <Result value={result} />
    </ApiPage>
  );
}
