import { useEffect, useState, type FormEvent } from 'react';
import { createSong, getGenres } from '../api';
import type { Genre } from '../../shared/types';

const CreateSongs = () => {
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [url, setUrl] = useState('');
  const [genreId, setGenreId] = useState('');
  const [genres, setGenres] = useState<Genre[] | null>(null);
  const [genresError, setGenresError] = useState('');
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    getGenres()
      .then(setGenres)
      .catch((e: Error) => setGenresError(e.message));
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await createSong({ title, artist, url, genre_id: parseInt(genreId) });
      setMessage({ ok: true, text: 'Song registered!' });
      setTitle('');
      setArtist('');
      setUrl('');
    } catch (err) {
      setMessage({ ok: false, text: err instanceof Error ? err.message : String(err) });
    }
  };

  return (
    <div className="row mt-4">
      <div className="col-md-6 mx-auto">
        <h1>Register your songs here!</h1>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              className="form-control"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              type="text"
              placeholder="Song title"
            />
          </div>
          <div className="mb-3">
            <label htmlFor="artist">Artist</label>
            <input
              id="artist"
              className="form-control"
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              type="text"
              placeholder="Artist"
            />
          </div>
          {genresError ? (
            `Error! ${genresError}`
          ) : !genres ? (
            'Loading...'
          ) : (
            <div className="mb-3">
              <label htmlFor="genre">Select musical genre</label>
              <select
                id="genre"
                className="form-select"
                onChange={(e) => setGenreId(e.target.value)}
                value={genreId}
              >
                <option value="">Genres</option>
                {genres.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="mb-3">
            <label htmlFor="url">Music URL</label>
            <input
              id="url"
              className="form-control"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              type="text"
              placeholder="https://www.mymusicstorage.com/mysong.mp3"
            />
            <small id="urlHelp" className="form-text text-muted">
              Please submit a url pointing to your music. Ending must be a valid music format
            </small>
          </div>
          <button className="btn btn-primary mb-4" type="submit">
            Submit
          </button>
          {message && (
            <div className={`alert ${message.ok ? 'alert-success' : 'alert-danger'}`} role="alert">
              {message.text}
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default CreateSongs;
