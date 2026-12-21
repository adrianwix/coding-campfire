import { useState } from 'react';
import { apiJson } from '../../../backend/client';
import { ApiPage, submitted } from '../../../backend/ui';

const SLUG = 'metric-imperial-converter';

interface Converted {
  string: string;
}

export default function MetricImperialConverter() {
  const [text, setText] = useState('');
  const [json, setJson] = useState('');
  const convert = async (input: string) => {
    const res = await apiJson<Converted | string>(SLUG, `/api/convert?${new URLSearchParams({ input })}`);
    const body = res.body;
    setText(typeof body === 'string' ? body : body.string);
    setJson(JSON.stringify(body));
  };
  return (
    <ApiPage slug={SLUG} title="Metric/Imperial Converter" dir="src/projects/06-security-qa/metric-imperial-converter">
      <h3>User stories</h3>
      <ol>
        <li>I can <b>GET</b> <code>/api/convert</code> with a single parameter containing an accepted number and unit and have it converted.</li>
        <li>I can convert 'gal' to 'L' and vice versa (1 gal to 3.78541 L).</li>
        <li>I can convert 'lbs' to 'kg' and vice versa (1 lbs to 0.453592 kg).</li>
        <li>I can convert 'mi' to 'km' and vice versa (1 mi to 1.60934 km).</li>
        <li>If my unit is invalid, the response is 'invalid unit'; if my number is invalid, 'invalid number'; if both, 'invalid number and unit'.</li>
        <li>I can use fractions, decimals or both (5, 1/2, 2.5/6); if nothing is provided it defaults to 1.</li>
        <li>My return consists of initNum, initUnit, returnNum, returnUnit and a string, rounded to 5 decimals.</li>
      </ol>
      <h3>Example usage</h3>
      <p><code>/api/convert?input=4gal</code> · <code>/api/convert?input=1/2km</code> · <code>/api/convert?input=5.4/3lbs</code> · <code>/api/convert?input=kg</code></p>
      <h3>Front-End</h3>
      <form id="convertForm" onSubmit={e => void convert(submitted(e).input ?? '')}>
        <input type="text" id="convertField" name="input" placeholder="3.1mi" style={{ width: 200 }} />
        <input id="convert" type="submit" value="Convert!" />
      </form>
      <p id="result">{text}</p>
      <code id="jsonResult">{json}</code>
    </ApiPage>
  );
}
