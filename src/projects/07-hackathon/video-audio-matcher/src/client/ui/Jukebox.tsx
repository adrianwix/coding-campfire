import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Field, PressButton, Select, StatusLamp } from '../../../../../../site/kit';
import { Sprite } from '../../../../../../site/art/Sprite';
import { playIcon, pauseIcon } from '../../../../../../site/art/ui';
import { getSongsByKeyword } from '../api';
import { record } from '../art';
import { titleCase } from './format';
import type { AudioState } from './ObservationWindow';
import { PATHS } from '../paths';
import type { Genre, Song } from '../../shared/types';

interface JukeboxProps {
	genres: Genre[] | null;
	genresError?: string;
	/** The genre whose songs are listed ('' for none yet). */
	genre: string;
	/** The genre the analysis chose, marked in the select. */
	matched?: string;
	onGenre: (genre: string) => void;
	/** URL of the song in the player, and whether it is sounding. */
	current?: string;
	state: AudioState;
	songError?: boolean;
	onPlay: (song: Song) => void;
	onStop: () => void;
	/** "with the film" when there is a video in the window. */
	withFilm: boolean;
}

/**
 * The jukebox beside the window: the genre on its dial, the songs of that genre as a row of records,
 * Play on each. The needle drops on the record while a song plays (instantly with reduced motion).
 */
export function Jukebox({ genres, genresError, genre, matched, onGenre, current, state, songError, onPlay, onStop, withFilm }: JukeboxProps) {
	const [songs, setSongs] = useState<Song[] | null>(null);
	const [error, setError] = useState('');

	useEffect(() => {
		if (!genre) {
			setSongs(null);
			return;
		}
		let cancelled = false;
		setSongs(null);
		setError('');
		getSongsByKeyword(genre)
			.then(s => !cancelled && setSongs(s))
			.catch((e: Error) => !cancelled && setError(e.message));
		return () => {
			cancelled = true;
		};
	}, [genre]);

	const nowPlaying = songs?.find(s => s.url === current);
	const playing = state === 'playing';

	return (
		<section className="vm-jukebox" aria-labelledby="vm-jukebox-title">
			<div className="vm-jukebox__head">
				<div className="vm-jukebox__deck" aria-hidden="true">
					<Sprite art={record} scale={4} className="vm-jukebox__record" />
					<span className={`vm-jukebox__arm ${playing ? 'is-down' : ''}`} />
				</div>
				<div className="vm-jukebox__heading">
					<h2 className="vm-jukebox__title" id="vm-jukebox-title">
						Jukebox
					</h2>
					<div aria-live="polite">
						{state === 'loading' && nowPlaying ? (
							<StatusLamp state="working">Fetching {titleCase(nowPlaying.title)}…</StatusLamp>
						) : playing && nowPlaying ? (
							<StatusLamp state="ok">
								Playing {titleCase(nowPlaying.title)}
								{withFilm ? ', in step with the film' : ''}
							</StatusLamp>
						) : songError ? (
							<StatusLamp state="error">That song’s file couldn’t be loaded. Try another one.</StatusLamp>
						) : (
							<StatusLamp state="idle">{withFilm ? 'Pick a song to play with the film' : 'Pick a song to play'}</StatusLamp>
						)}
					</div>
				</div>
			</div>

			<div className="vm-jukebox__body">
				{genresError ? (
					<p className="vm-note vm-note--error">The genres couldn’t be loaded: {genresError}</p>
				) : (
					<Field id="genre-select" label="Genre" hint={matched ? `Claude’s match is ${matched}. Choose another to hear its songs.` : 'Choose a genre to hear its songs.'}>
						{p => (
							<Select {...p} value={genre} onChange={e => onGenre(e.target.value)} disabled={!genres}>
								<option value="">{genres ? 'Choose a genre' : 'Loading genres…'}</option>
								{genres?.map(g => (
									<option key={g.id} value={g.name}>
										{g.name}
										{g.name === matched ? ' (match)' : ''}
									</option>
								))}
							</Select>
						)}
					</Field>
				)}

				<div className="vm-songs" aria-live="polite" aria-busy={genre !== '' && !songs && !error}>
					{!genre ? (
						<p className="vm-songs__empty">The records for a genre appear here.</p>
					) : error ? (
						<p className="vm-note vm-note--error">The songs couldn’t be loaded: {error}</p>
					) : !songs ? (
						<p className="vm-songs__empty">Finding the {genre} records…</p>
					) : songs.length === 0 ? (
						<p className="vm-songs__empty">
							No {genre} songs on the shelf yet. <Link to={PATHS.register}>Register one</Link> and it plays here.
						</p>
					) : (
						<ul className="vm-songs__list">
							{songs.map(song => {
								const on = song.url === current && state !== 'stopped';
								return (
									<li key={song.id} className={`vm-song ${song.url === current ? 'is-current' : ''}`}>
										<span className="vm-song__text">
											<span className="vm-song__title">{titleCase(song.title)}</span>
											<span className="vm-song__artist">{titleCase(song.artist)}</span>
										</span>
										<PressButton
											variant={on ? 'primary' : 'secondary'}
											className="vm-song__play"
											icon={<Sprite art={on ? pauseIcon : playIcon} scale={2} />}
											aria-pressed={on}
											onClick={() => (on ? onStop() : onPlay(song))}
										>
											{on ? 'Stop' : 'Play'}
											<span className="ps-visually-hidden"> {titleCase(song.title)}</span>
										</PressButton>
									</li>
								);
							})}
						</ul>
					)}
				</div>
			</div>
			<p className="vm-jukebox__credit">
				The starter songs are by Kevin MacLeod (<a href="https://incompetech.com">incompetech.com</a>), licensed{' '}
				<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. The team’s 2018 song list was lost, so rock and folk start
				empty.
			</p>
		</section>
	);
}
