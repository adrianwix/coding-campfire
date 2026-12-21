import { useState } from 'react';
import { AlgorithmPage } from '../../../site/AlgorithmPage';
import { convertToRoman } from './romanNumeralConverter';

export default function RomanNumeralConverter() {
  const [value, setValue] = useState('36');
  const number = Number(value);
  const valid = value.trim() !== '' && Number.isInteger(number) && number > 0 && number < 4000;
  return (
    <AlgorithmPage title="Roman Numeral Converter" dir="src/projects/02-algorithms/roman-numeral-converter">
      <p>Convert the given number into a Roman numeral.</p>
      <form onSubmit={e => e.preventDefault()}>
        <label htmlFor="number">Number (1 to 3999)</label>
        <input id="number" type="number" min={1} max={3999} value={value} onChange={e => setValue(e.target.value)} />
      </form>
      <p id="output" className="api-result" role="status">
        {valid ? <><code>convertToRoman({number})</code> returns <strong>{convertToRoman(number)}</strong></> : 'Enter a whole number from 1 to 3999.'}
      </p>
    </AlgorithmPage>
  );
}
