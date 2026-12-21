import { useState } from 'react';
import { AlgorithmPage } from '../../../site/AlgorithmPage';
import { rot13 } from './caesarsCipher';

export default function CaesarsCipher() {
  const [text, setText] = useState('SERR PBQR PNZC');
  return (
    <AlgorithmPage title="Caesars Cipher" dir="src/projects/02-algorithms/caesars-cipher">
      <p>ROT13: each letter shifts 13 places; spaces and punctuation stay. Applying it twice gives the original.</p>
      <form onSubmit={e => e.preventDefault()}>
        <label htmlFor="input">Text</label>
        <textarea id="input" value={text} onChange={e => setText(e.target.value)} />
      </form>
      <p id="output" className="api-result" role="status">{rot13(text)}</p>
    </AlgorithmPage>
  );
}
