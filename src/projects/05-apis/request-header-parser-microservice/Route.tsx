import { useEffect, useState } from 'react';
import { apiJson } from '../../../backend/client';
import { ApiPage, Result } from '../../../backend/ui';

const SLUG = 'request-header-parser-microservice';

export default function RequestHeaderParser() {
  const [result, setResult] = useState<unknown>();
  const run = async () => setResult((await apiJson(SLUG, '/api/whoami')).body);
  useEffect(() => void run(), []);
  return (
    <ApiPage
      slug={SLUG}
      title="Request Header Parser Microservice"
      dir="src/projects/05-apis/request-header-parser-microservice"
      notice={
        <>
          <strong>Your IP address is not visible here.</strong> This backend runs inside your browser, and a
          browser can't see its own public IP address (asking a third-party service would send it your
          visit). So <code>ipaddress</code> says so instead. <code>language</code> and <code>software</code> come
          from your browser: <code>navigator.languages</code> and <code>navigator.userAgent</code>. The Node
          version of this project, started with <code>npm run api -- request-header-parser-microservice</code>, returns the
          real address.
        </>
      }
    >
      <h3>User story</h3>
      <p>
        I can get the IP address, preferred languages (from header <code>Accept-Language</code>) and system
        info (from header <code>User-Agent</code>) for my device.
      </p>
      <h3>Example usage</h3>
      <p><code>[base url]/api/whoami</code></p>
      <button type="button" onClick={() => void run()}>GET /api/whoami</button>
      <Result id="whoami-result" value={result} />
    </ApiPage>
  );
}
