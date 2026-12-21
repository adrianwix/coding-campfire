import { useEffect, useState } from 'react';
import { Link, useT } from '../../../../../../site/i18n';
import { messages } from '../i18n';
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
	const { t, rich } = useT(messages);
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
						{t('jukebox.title')}
					</h2>
					<div aria-live="polite">
						{state === 'loading' && nowPlaying ? (
							<StatusLamp state="working">{t('jukebox.fetching', { title: titleCase(nowPlaying.title) })}</StatusLamp>
						) : playing && nowPlaying ? (
							<StatusLamp state="ok">
								{t(withFilm ? 'jukebox.playingFilm' : 'jukebox.playing', { title: titleCase(nowPlaying.title) })}
							</StatusLamp>
						) : songError ? (
							<StatusLamp state="error">{t('jukebox.songError')}</StatusLamp>
						) : (
							<StatusLamp state="idle">{withFilm ? t('jukebox.pickFilm') : t('jukebox.pick')}</StatusLamp>
						)}
					</div>
				</div>
			</div>

			<div className="vm-jukebox__body">
				{genresError ? (
					<p className="vm-note vm-note--error">{t('jukebox.genresFailed', { error: genresError })}</p>
				) : (
					<Field id="genre-select" label={t('jukebox.genre')} hint={matched ? t('jukebox.hintMatch', { genre: matched }) : t('jukebox.hint')}>
						{p => (
							<Select {...p} value={genre} onChange={e => onGenre(e.target.value)} disabled={!genres}>
								<option value="">{genres ? t('jukebox.choose') : t('jukebox.loading')}</option>
								{genres?.map(g => (
									<option key={g.id} value={g.name}>
										{g.name}
										{g.name === matched ? t('jukebox.matchSuffix') : ''}
									</option>
								))}
							</Select>
						)}
					</Field>
				)}

				<div className="vm-songs" aria-live="polite" aria-busy={genre !== '' && !songs && !error}>
					{!genre ? (
						<p className="vm-songs__empty">{t('jukebox.empty')}</p>
					) : error ? (
						<p className="vm-note vm-note--error">{t('jukebox.songsFailed', { error })}</p>
					) : !songs ? (
						<p className="vm-songs__empty">{t('jukebox.finding', { genre })}</p>
					) : songs.length === 0 ? (
						<p className="vm-songs__empty">
							{rich('jukebox.noSongs', { genre, link: c => <Link to={PATHS.register}>{c}</Link> })}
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
											{on ? t('jukebox.stop') : t('jukebox.play')}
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
				{rich('jukebox.credit', {
					site: c => <a href="https://incompetech.com">{c}</a>,
					license: c => <a href="https://creativecommons.org/licenses/by/4.0/">{c}</a>,
				})}
			</p>
		</section>
	);
}
