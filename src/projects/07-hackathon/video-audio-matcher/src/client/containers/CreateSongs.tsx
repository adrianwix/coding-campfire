import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { Console, Field, PressButton, Select, StatusLamp, TextInput } from '../../../../../../site/kit';
import { Sprite } from '../../../../../../site/art/Sprite';
import { useSound } from '../../../../../../site/sound';
import { record } from '../art';
import { createSong, getGenres, getSongsByKeyword } from '../api';
import { titleCase } from '../ui/format';
import { PATHS } from '../paths';
import type { Genre, Song } from '../../shared/types';

type Errors = Partial<Record<'title' | 'artist' | 'genre' | 'url', string>>;

function validate(title: string, artist: string, genreId: string, url: string): Errors {
	const errors: Errors = {};
	if (!title.trim()) errors.title = 'Give the song a title.';
	if (!artist.trim()) errors.artist = 'Say who it’s by.';
	if (!genreId) errors.genre = 'Choose the genre it plays under.';
	if (!/^https?:\/\/\S+$/i.test(url.trim())) errors.url = 'Use a full address starting with https://, pointing to the audio file.';
	return errors;
}

/** `/video-audio-matcher/createsong`: the ticket office, where songs join the jukebox. */
const CreateSongs = () => {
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
		const found = validate(title, artist, genreId, url);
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
			setMessage({ ok: true, text: `${titleCase(song.title)} is on the ${genre ?? ''} shelf. It plays in the jukebox when that genre matches.` });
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
			<Console title="Ticket office" aside={<Sprite art={record} scale={2} />} className="vm-office">
				<div className="vm-office__grid">
					<form className="vm-office__form" onSubmit={handleSubmit} noValidate>
						<p className="vm-lede">Add a song and it joins the jukebox for its genre. It’s stored in this browser only.</p>
						<div className="vm-office__pair">
							<Field id="title" label="Title" error={errors.title}>
								{p => <TextInput {...p} ref={titleRef} autoComplete="off" value={title} onChange={e => setTitle(e.target.value)} placeholder="Desert City" />}
							</Field>
							<Field id="artist" label="Artist" error={errors.artist}>
								{p => <TextInput {...p} autoComplete="off" value={artist} onChange={e => setArtist(e.target.value)} placeholder="Kevin MacLeod" />}
							</Field>
						</div>
						<Field id="genre" label="Genre" error={errors.genre ?? (genresError ? `The genres couldn’t be loaded: ${genresError}` : undefined)}>
							{p => (
								<Select {...p} value={genreId} onChange={e => setGenreId(e.target.value)} disabled={!genres}>
									<option value="">{genres ? 'Choose a genre' : 'Loading genres…'}</option>
									{genres?.map(g => (
										<option key={g.id} value={g.id}>
											{g.name}
										</option>
									))}
								</Select>
							)}
						</Field>
						<Field id="url" label="Music URL" hint="A link straight to the audio file, such as an .mp3." error={errors.url}>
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
								Register song
							</PressButton>
							<div id="song-message" aria-live="polite" className={message ? (message.ok ? 'is-success' : 'is-error') : undefined}>
								{message && <StatusLamp state={message.ok ? 'ok' : 'error'}>{message.text}</StatusLamp>}
							</div>
						</div>
					</form>

					<section className="vm-shelf" aria-labelledby="vm-shelf-title">
						<h3 className="vm-shelf__title" id="vm-shelf-title">
							On the shelf
						</h3>
						{songsError ? (
							<p className="vm-note vm-note--error">The songs couldn’t be loaded: {songsError}</p>
						) : !songs || !genres ? (
							<p className="vm-songs__empty">Counting the records…</p>
						) : (
							<dl className="vm-shelf__list">
								{byGenre.map(({ genre, songs: list }) => (
									<div key={genre.id} className="vm-shelf__genre">
										<dt>
											{genre.name} <span className="vm-shelf__count">{list.length}</span>
										</dt>
										{list.length === 0 ? (
											<dd className="vm-shelf__none">No songs yet</dd>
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
							<Link to={PATHS.match}>Match music to a video</Link>
						</p>
					</section>
				</div>
			</Console>
		</div>
	);
};

export default CreateSongs;
