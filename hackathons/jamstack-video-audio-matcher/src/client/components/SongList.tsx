import type { Song } from '../../shared/types';

interface SongListProps {
  songs: Song[];
  updateAudioUrl: (url: string) => void;
}

const titleCase = (s: string) =>
  s
    .split('-')
    .map((e) => (e ? e[0].toUpperCase() + e.slice(1) : e))
    .join(' ');

const SongList = ({ songs, updateAudioUrl }: SongListProps) => (
  <div className="card">
    <div className="card-body">
      <p>Choose your song by clicking on it</p>
      {songs.length === 0 && <p>No songs registered for this genre yet.</p>}
      {songs.map(({ id, title, url, artist }) => (
        <button
          className="btn btn-outline-primary w-100 d-block"
          title={title}
          onClick={() => updateAudioUrl(url)}
          key={id}
        >
          <p className="my-1">{`${titleCase(title)} - ${titleCase(artist)}`}</p>
        </button>
      ))}
    </div>
  </div>
);

export default SongList;
