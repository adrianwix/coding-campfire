import { useEffect, useState, type ChangeEvent } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSpinner } from '@fortawesome/free-solid-svg-icons';
import Input, { findBestMatch, reduceAPIresponseToOneArray, showMatch } from '../components/Input';
import Player from '../components/Player';
import SongQuery from '../components/Query';
import { getGenres } from '../api';
import { grabFrames } from '../frames';
import GenreToDescriptive from '../../shared/genre-to-descriptive';
import type { AnalyzeResponse, Genre } from '../../shared/types';
import recorded from '../recorded-analyses.json';

// Demo clips from the 2018 hackathon, served by this app so their frames can be read.
const demoVideos = import.meta.glob<string>('../../../demo-videos/*.mp4', {
  eager: true,
  query: '?url',
  import: 'default',
});
const DEMO_FILES = ['Dunes1.mp4', 'Istanbul.mp4', 'coffe.mp4', 'traffic.mp4'];
const DEMO_VIDEOS = DEMO_FILES.map((file) => ({
  file,
  url: new URL(demoVideos[`../../../demo-videos/${file}`], window.location.href).href,
}));

interface RecordedAnalysis extends AnalyzeResponse {
  video: string;
  model: string;
  recordedAt: string;
}
const RECORDED = recorded.analyses as RecordedAnalysis[];

type Mode = 'recorded' | 'live';

const genreOf = (analysis: AnalyzeResponse) =>
  findBestMatch(showMatch(reduceAPIresponseToOneArray(analysis), GenreToDescriptive));

/** Declaration shown next to the key field. */
function KeyDeclaration() {
  return (
    <p className="small text-start" id="key-declaration">
      <strong>Your key stays in this browser tab.</strong> It is sent only to Anthropic's API
      (api.anthropic.com), and it is never stored or logged: not in local storage, cookies or the URL.
      It is cleared when you leave or reload this page.
    </p>
  );
}

const Match = () => {
  const [mode, setMode] = useState<Mode>('recorded');
  const [apiKey, setApiKey] = useState('');
  const [searchGenre, setSearchGenre] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [recordedFile, setRecordedFile] = useState('');
  const [selectGenre, setSelectGenre] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [genres, setGenres] = useState<Genre[]>([]);

  useEffect(() => {
    getGenres()
      .then(setGenres)
      .catch(() => setGenres([]));
  }, []);

  const reset = (url: string) => {
    // a new video: reset the previous analysis
    setVideoUrl(url);
    setSearchGenre('');
    setSelectGenre('');
    setAudioUrl('');
    setError('');
    setRecordedFile('');
  };

  const switchMode = (next: Mode) => {
    setMode(next);
    reset('');
  };

  // Your own key: frames are grabbed in this tab and sent to Anthropic with the visitor's key.
  const analyzeLive = async (src: string) => {
    reset(src);
    if (!apiKey.trim()) {
      setError('Paste your Anthropic API key first.');
      return;
    }
    setBusy(true);
    try {
      const frames = await grabFrames(src);
      const { analyzeWithKey } = await import('../analyze-browser');
      setSearchGenre(genreOf(await analyzeWithKey(apiKey.trim(), frames)));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  // Recorded demo: the saved analysis of a demo clip, no network call.
  const showRecorded = (file: string, url: string) => {
    reset(url);
    setRecordedFile(file);
    const analysis = RECORDED.find((r) => r.video === file);
    if (analysis) setSearchGenre(genreOf(analysis));
  };

  const recordedAnalysis = RECORDED.find((r) => r.video === recordedFile);
  const handleSelectChange = (e: ChangeEvent<HTMLSelectElement>) => setSelectGenre(e.target.value);

  return (
    <div className="row">
      <div className="col">
        <h1 className="text-center display-4 mt-4">Find a Match!!</h1>

        <div className="card text-center">
          <div className="card-body">
            <div className="btn-group mb-3" role="group" aria-label="Mode">
              <button
                type="button"
                id="mode-recorded"
                className={`btn ${mode === 'recorded' ? 'btn-primary' : 'btn-outline-primary'}`}
                aria-pressed={mode === 'recorded'}
                onClick={() => switchMode('recorded')}
              >
                Recorded demo
              </button>
              <button
                type="button"
                id="mode-live"
                className={`btn ${mode === 'live' ? 'btn-primary' : 'btn-outline-primary'}`}
                aria-pressed={mode === 'live'}
                onClick={() => switchMode('live')}
              >
                Your own key
              </button>
            </div>

            {mode === 'recorded' ? (
              <div id="recorded-panel">
                <p className="fw-bold">
                  <span className="badge text-bg-secondary me-2">Recorded</span>
                  Pick one of the 2018 demo clips. Its saved analysis is shown, nothing is sent anywhere.
                </p>
                {RECORDED.length === 0 && (
                  <div className="alert alert-warning" role="status" id="no-recorded">
                    No recorded analyses are saved in this repository, so there is nothing recorded to show yet
                    (the original 2018 results were not kept). The clips below play, but have no saved
                    analysis. To see a real analysis, switch to <em>Your own key</em>.
                  </div>
                )}
                <ul className="list-group">
                  {DEMO_VIDEOS.map(({ file, url }) => (
                    <li className="list-group-item" key={file}>
                      <button
                        type="button"
                        className="btn btn-link"
                        onClick={() => showRecorded(file, url)}
                      >
                        {file}
                      </button>
                      {RECORDED.some((r) => r.video === file) ? ' (analysis saved)' : ' (no saved analysis)'}
                    </li>
                  ))}
                </ul>
                {recordedFile && recordedAnalysis && (
                  <p className="mt-3" id="recorded-info">
                    <span className="badge text-bg-secondary me-2">Recorded</span>
                    {recordedAnalysis.model}, {recordedAnalysis.recordedAt}. Concepts:{' '}
                    {reduceAPIresponseToOneArray(recordedAnalysis).join(', ')}
                  </p>
                )}
                {recordedFile && !recordedAnalysis && (
                  <p className="mt-3" id="recorded-missing">No saved analysis for {recordedFile}.</p>
                )}
              </div>
            ) : (
              <div id="live-panel">
                <p className="fw-bold">
                  Submit a url finishing with .mp4, or upload a video file, or use a demo clip. Claude looks at
                  six frames from it and picks the best genre.
                </p>
                <form className="my-3 text-start" onSubmit={(e) => e.preventDefault()}>
                  <label htmlFor="api-key" className="form-label">Your Anthropic API key</label>
                  <input
                    id="api-key"
                    className="form-control"
                    type="password"
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="sk-ant-..."
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                  />
                  <KeyDeclaration />
                </form>
                <div className="d-flex flex-wrap gap-2 justify-content-center">
                  {DEMO_VIDEOS.map(({ file, url }) => (
                    <button
                      type="button"
                      key={file}
                      className="btn btn-outline-secondary btn-sm"
                      disabled={busy}
                      onClick={() => void analyzeLive(url)}
                    >
                      Analyse {file}
                    </button>
                  ))}
                </div>
                <Input onSource={(src) => void analyzeLive(src)} disabled={busy} />
                <p className="small">
                  Remote videos need a host that allows reading frames; if yours blocks it, download the video
                  and upload the file instead.
                </p>
              </div>
            )}
            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}
            {videoUrl && <Player audio={audioUrl} video={videoUrl} />}
          </div>
        </div>

        {searchGenre ? (
          <div className="row my-4">
            <div className="col-md-6 my-1">
              <div className="card">
                <div className="card-body">
                  <p>
                    Genre Match: <em>{searchGenre}</em>
                  </p>
                  <p>Or choose an other genre:</p>
                  <select
                    className="form-select"
                    name="Genre"
                    value={selectGenre}
                    onChange={handleSelectChange}
                  >
                    <option value="" disabled>
                      Select your option
                    </option>
                    {genres.map((g) => (
                      <option key={g.id} value={g.name}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <SongQuery updateAudioUrl={setAudioUrl} keyword={selectGenre || searchGenre} />
          </div>
        ) : busy && !error ? (
          <div className="w-100 text-center">
            <FontAwesomeIcon style={{ fontSize: '50px', margin: '30px 0' }} icon={faSpinner} spin />
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default Match;
