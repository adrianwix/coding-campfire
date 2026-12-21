import { useEffect, useState, type ChangeEvent } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSpinner } from '@fortawesome/free-solid-svg-icons';
import Input from '../components/Input';
import Player from '../components/Player';
import SongQuery from '../components/Query';
import { getGenres } from '../api';
import type { Genre } from '../../shared/types';

// Demo clips from the 2018 hackathon, served by this app so their frames can be read.
const demoVideos = import.meta.glob<string>('../../../demo-videos/*.mp4', {
  eager: true,
  query: '?url',
  import: 'default',
});
const DEMO_VIDEOS = ['Dunes1.mp4', 'Istanbul.mp4', 'coffe.mp4', 'traffic.mp4'].map(
  (file) => new URL(demoVideos[`../../../demo-videos/${file}`], window.location.href).href,
);

const Match = () => {
  const [searchGenre, setSearchGenre] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [selectGenre, setSelectGenre] = useState('');
  const [error, setError] = useState('');
  const [genres, setGenres] = useState<Genre[]>([]);

  useEffect(() => {
    getGenres()
      .then(setGenres)
      .catch(() => setGenres([]));
  }, []);

  const updateVideoUrl = (url: string) => {
    // a new video: reset the previous analysis
    setVideoUrl(url);
    setSearchGenre('');
    setSelectGenre('');
    setAudioUrl('');
    setError('');
  };

  const handleSelectChange = (e: ChangeEvent<HTMLSelectElement>) => setSelectGenre(e.target.value);

  return (
    <div className="row">
      <div className="col">
        <h1 className="text-center display-4 mt-4">Find a Match!!</h1>

        <div className="card text-center">
          <div className="card-body">
            <ul className="list-group">
              <p className="fw-bold">
                Submit a url finishing with .mp4, or upload a video file. Wait till it loads,
                choose a song, play the video! <br />
                Don't have your video online yet? Try one of these demo videos (if another host blocks
                access to the frames, download the video and upload the file instead):
              </p>
              {DEMO_VIDEOS.map((url) => (
                <li className="list-group-item" key={url}>
                  {url}
                </li>
              ))}
            </ul>
            <Input
              upDateSearchGenre={setSearchGenre}
              updateVideoUrl={updateVideoUrl}
              onError={setError}
            />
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
        ) : videoUrl && !error ? (
          <div className="w-100 text-center">
            <FontAwesomeIcon style={{ fontSize: '50px', margin: '30px 0' }} icon={faSpinner} spin />
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default Match;
