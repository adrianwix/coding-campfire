import { useState } from 'react';
import { apiJson } from '../../../backend/client';
import { ApiPage, Result, submitted } from '../../../backend/ui';

const SLUG = 'timestamp-microservice';

export default function Timestamp() {
  const [result, setResult] = useState<unknown>();
  const run = async (date: string) => {
    const res = await apiJson(SLUG, `/api/timestamp${date ? '/' + encodeURIComponent(date) : ''}`);
    setResult({ request: `GET /api/timestamp${date ? '/' + date : ''}`, status: res.status, response: res.body });
  };
  return (
    <ApiPage slug={SLUG} title="Timestamp Microservice" dir="src/projects/05-apis/timestamp-microservice">
      <h3>User stories</h3>
      <ol className="user-stories">
        <li>The API endpoint is <code>GET [project_url]/api/timestamp/:date_string?</code></li>
        <li>A date string is valid if it can be parsed by <code>new Date(date_string)</code>; a number is a unix timestamp in seconds.</li>
        <li>If the date string is empty, the service uses the current time.</li>
        <li>A valid date returns <code>{'{"unix": <date.getTime()>, "utc": <date.toUTCString()>}'}</code>.</li>
        <li>An invalid date returns <code>{'{"unix": null, "utc": "Invalid Date"}'}</code>.</li>
      </ol>
      <h3>Try it</h3>
      <form id="timestamp-form" onSubmit={e => void run(submitted(e).date ?? '')}>
        <label htmlFor="date_input">Date string (empty = now)</label>
        <input id="date_input" type="text" name="date" placeholder="2015-12-25 or 1450137600" />
        <input type="submit" value="GET /api/timestamp" />
      </form>
      <div className="api-row">
        Examples:
        {['2015-12-25', '1450137600', 'not-a-date', ''].map(d => (
          <button key={d} type="button" onClick={() => void run(d)}>
            {d || '(empty)'}
          </button>
        ))}
      </div>
      <Result value={result} />
    </ApiPage>
  );
}
