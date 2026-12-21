import { useState } from 'react';
import { resetProject } from '../../../../../../backend/client';

/** "Reset this project's data": clears the songs this browser stored and re-seeds the genres. */
const ResetData = () => {
  const [message, setMessage] = useState('');
  return (
    <div className="container my-5 text-center small">
      <button
        type="button"
        id="reset-data"
        className="btn btn-outline-secondary btn-sm"
        onClick={async () => {
          if (!window.confirm("Delete this project's data in this browser?")) return;
          await resetProject('video-audio-matcher');
          setMessage('Data reset to the seeded genres and placeholder songs.');
        }}
      >
        Reset this project's data
      </button>{' '}
      <span>Songs you register are stored in this browser only (IndexedDB).</span>
      {message && <strong role="status"> {message}</strong>}
    </div>
  );
};

export default ResetData;
