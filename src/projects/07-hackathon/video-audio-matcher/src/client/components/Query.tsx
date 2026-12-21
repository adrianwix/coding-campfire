import { useEffect, useState } from 'react';
import SongList from './SongList';
import { getSongsByKeyword } from '../api';
import type { Song } from '../../shared/types';

interface SongQueryProps {
  keyword: string;
  updateAudioUrl: (url: string) => void;
}

const SongQuery = ({ keyword, updateAudioUrl }: SongQueryProps) => {
  const [songs, setSongs] = useState<Song[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setSongs(null);
    setError(null);
    getSongsByKeyword(keyword)
      .then((s) => !cancelled && setSongs(s))
      .catch((e: Error) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [keyword]);

  return (
    <div className="col-md-6 my-1">
      {error ? (
        <p>Error :( {error}</p>
      ) : songs ? (
        <SongList updateAudioUrl={updateAudioUrl} songs={songs} />
      ) : (
        <p>Loading...</p>
      )}
    </div>
  );
};

export default SongQuery;
