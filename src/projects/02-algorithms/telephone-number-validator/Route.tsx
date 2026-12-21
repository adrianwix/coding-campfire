import { useState } from 'react';
import { AlgorithmPage } from '../../../site/AlgorithmPage';
import { telephoneCheck } from './telephoneNumberValidator';

const examples = ['555-555-5555', '(555)555-5555', '1 555-555-5555', '555-5555', '5555555555', '2 (757) 622-7382', '(6054756961)', '1 (555) 555-5555'];

export default function TelephoneNumberValidator() {
  const [text, setText] = useState('1 (555) 555-5555');
  return (
    <AlgorithmPage title="Telephone Number Validator" dir="src/projects/02-algorithms/telephone-number-validator">
      <p>Return true if the string looks like a valid US phone number.</p>
      <form onSubmit={e => e.preventDefault()}>
        <label htmlFor="user-input">Phone number</label>
        <input id="user-input" type="text" value={text} onChange={e => setText(e.target.value)} />
      </form>
      <p id="results-div" className="api-result" role="status">
        <code>telephoneCheck({JSON.stringify(text)})</code> returns <strong>{String(telephoneCheck(text))}</strong>
      </p>
      <div className="api-row">
        Examples:
        {examples.map(ex => <button key={ex} type="button" onClick={() => setText(ex)}>{ex}</button>)}
      </div>
    </AlgorithmPage>
  );
}
