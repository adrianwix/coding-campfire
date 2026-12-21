import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useT, type Translator } from '../../../../../../site/i18n';
import { messages } from '../i18n';
import { Console, Field, PressButton, Select, StatusLamp, TextInput } from '../../../../../../site/kit';
import { Sprite } from '../../../../../../site/art/Sprite';
import { useSound } from '../../../../../../site/sound';
import { record } from '../art';
import { createSong, getGenres, getSongsByKeyword } from '../api';
import { titleCase } from '../ui/format';
import { PATHS } from '../paths';
import type { Genre, Song } from '../../shared/types';

type Errors = Partial<Record<'title' | 'artist' | 'genre' | 'url', string>>;

function validate(t: Translator<typeof messages.en>['t'], title: string, artist: string, genreId: string, url: string): Errors {
	const errors: Errors = {};
	if (!title.trim()) errors.title = t('office.errTitle');
	if (!artist.trim()) errors.artist = t('office.errArtist');
	if (!genreId) errors.genre = t('office.errGenre');
	if (!/^https?:\/\/\S+$/i.test(url.trim())) errors.url = t('office.errUrl');
	return errors;
}

/** `/video-audio-matcher/createsong`: the ticket office, where songs join the jukebox. */
const CreateSongs = () => {
	const { t } = useT(messages);
	const { play } = useSound();
	const [title, setTitle] = useState('');
	const [artist, setArtist] = useState('');
	const [url, setUrl] = useState('');
	const [genreId, setGenreId] = useState('');
	const [genres, setGenres] = useState<Genre[] | null>(null);
	const [genresError, setGenresError] = useState('');
	const [errors, setErrors] = useState<Errors>({});
	const [busy, setBusy] = useState(false);
	const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
	const [songs, setSongs] = useState<Song[] | null>(null);
	const [songsError, setSongsError] = useState('');
	const [newest, setNewest] = useState<string>();
	const titleRef = useRef<HTMLInputElement>(null);

	const loadSongs = useCallback(() => {
		getSongsByKeyword('')
			.then(s => {
				setSongs(s);
				setSongsError('');
			})
			.catch((e: Error) => setSongsError(e.message));
	}, []);

	useEffect(() => {
		getGenres()
			.then(setGenres)
			.catch((e: Error) => setGenresError(e.message));
		loadSongs();
	}, [loadSongs]);

	const handleSubmit = async (e: FormEvent) => {
		e.preventDefault();
		const found = validate(t, title, artist, genreId, url);
		setErrors(found);
		setMessage(null);
		const first = (['title', 'artist', 'genre', 'url'] as const).find(k => found[k]);
		if (first) {
			document.getElementById(first)?.focus();
			return;
		}
		setBusy(true);
		try {
			const song = await createSong({ title, artist, url, genre_id: parseInt(genreId) });
			const genre = genres?.find(g => g.id === song.genre_id)?.name;
			setMessage({ ok: true, text: t('office.added', { title: titleCase(song.title), genre: genre ?? '' }) });
			setNewest(song.id);
			setTitle('');
			setArtist('');
			setUrl('');
			play('stamp');
			loadSongs();
			titleRef.current?.focus();
		} catch (err) {
			setMessage({ ok: false, text: err instanceof Error ? err.message : String(err) });
		} finally {
			setBusy(false);
		}
	};

	const byGenre = (genres ?? []).map(g => ({ genre: g, songs: (songs ?? []).filter(s => s.genre_id === g.id) }));

	return (
		<div className="vm-page vm-page--register">
			<Console title={t('office.title')} aside={<Sprite art={record} scale={2} />} className="vm-office">
				<div className="vm-office__grid">
					<form className="vm-office__form" onSubmit={handleSubmit} noValidate>
						<p className="vm-lede">{t('office.lede')}</p>
						<div className="vm-office__pair">
							<Field id="title" label={t('office.fieldTitle')} error={errors.title}>
								{p => <TextInput {...p} ref={titleRef} autoComplete="off" value={title} onChange={e => setTitle(e.target.value)} placeholder="Desert City" />}
							</Field>
							<Field id="artist" label={t('office.fieldArtist')} error={errors.artist}>
								{p => <TextInput {...p} autoComplete="off" value={artist} onChange={e => setArtist(e.target.value)} placeholder="Kevin MacLeod" />}
							</Field>
						</div>
						<Field id="genre" label={t('office.fieldGenre')} error={errors.genre ?? (genresError ? t('office.genresFailed', { error: genresError }) : undefined)}>
							{p => (
								<Select {...p} value={genreId} onChange={e => setGenreId(e.target.value)} disabled={!genres}>
									<option value="">{genres ? t('office.chooseGenre') : t('office.loadingGenres')}</option>
									{genres?.map(g => (
										<option key={g.id} value={g.id}>
											{g.name}
										</option>
									))}
								</Select>
							)}
						</Field>
						<Field id="url" label={t('office.fieldUrl')} hint={t('office.urlHint')} error={errors.url}>
							{p => (
								<TextInput
									{...p}
									mono
									type="url"
									inputMode="url"
									autoComplete="off"
									spellCheck={false}
									value={url}
									onChange={e => setUrl(e.target.value)}
									placeholder="https://example.com/song.mp3"
								/>
							)}
						</Field>
						<div className="vm-office__row">
							<PressButton type="submit" variant="primary" busy={busy}>
								{t('office.submit')}
							</PressButton>
							<div id="song-message" aria-live="polite" className={message ? (message.ok ? 'is-success' : 'is-error') : undefined}>
								{message && <StatusLamp state={message.ok ? 'ok' : 'error'}>{message.text}</StatusLamp>}
							</div>
						</div>
					</form>

					<section className="vm-shelf" aria-labelledby="vm-shelf-title">
						<h3 className="vm-shelf__title" id="vm-shelf-title">
							{t('office.shelf')}
						</h3>
						{songsError ? (
							<p className="vm-note vm-note--error">{t('office.songsFailed', { error: songsError })}</p>
						) : !songs || !genres ? (
							<p className="vm-songs__empty">{t('office.counting')}</p>
						) : (
							<dl className="vm-shelf__list">
								{byGenre.map(({ genre, songs: list }) => (
									<div key={genre.id} className="vm-shelf__genre">
										<dt>
											{genre.name} <span className="vm-shelf__count">{list.length}</span>
										</dt>
										{list.length === 0 ? (
											<dd className="vm-shelf__none">{t('office.none')}</dd>
										) : (
											list.map(s => (
												<dd key={s.id} className={s.id === newest ? 'is-new' : undefined}>
													{titleCase(s.title)} <span className="vm-shelf__artist">{titleCase(s.artist)}</span>
												</dd>
											))
										)}
									</div>
								))}
							</dl>
						)}
						<p className="vm-shelf__next">
							<Link to={PATHS.match}>{t('office.next')}</Link>
						</p>
					</section>
				</div>
			</Console>
		</div>
	);
};

export default CreateSongs;
