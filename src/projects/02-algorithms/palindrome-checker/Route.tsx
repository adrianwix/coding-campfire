import { useState } from 'react';
import { AlgorithmPage } from '../../../site/AlgorithmPage';
import { palindrome } from './palindromeChecker';

export default function PalindromeChecker() {
  const [text, setText] = useState('eye');
  const [checked, setChecked] = useState<string | null>(null);
  return (
    <AlgorithmPage title="Palindrome Checker" dir="src/projects/02-algorithms/palindrome-checker">
      <p>Return true if the given string is a palindrome, ignoring punctuation, case and spacing.</p>
      <form onSubmit={e => { e.preventDefault(); setChecked(text); }}>
        <label htmlFor="text-input">Text</label>
        <input id="text-input" type="text" value={text} onChange={e => setText(e.target.value)} />
        <button id="check-btn" type="submit">Check</button>
      </form>
      <div className="api-row">
        Examples:
        {['eye', 'A man, a plan, a canal. Panama', '0_0 (: /-\\ :) 0-0', 'almostomla', 'five|\\_/|four'].map(ex => (
          <button key={ex} type="button" onClick={() => { setText(ex); setChecked(ex); }}>{ex}</button>
        ))}
      </div>
      {checked !== null && (
        <p id="result" className="api-result" role="status">
          <code>palindrome({JSON.stringify(checked)})</code> returns <strong>{String(palindrome(checked))}</strong>
        </p>
      )}
    </AlgorithmPage>
  );
}
