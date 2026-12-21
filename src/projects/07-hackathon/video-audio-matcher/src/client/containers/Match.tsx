import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useT, type Formatters, type Translator } from '../../../../../../site/i18n';
import { messages } from '../i18n';
import { Console, DepartureBoard, Field, PressButton, SourceTag, StatusLamp, TextInput, type BoardRow } from '../../../../../../site/kit';
import { Sprite } from '../../../../../../site/art/Sprite';
import { useReducedMotion } from '../../../../../../site/art/useScenery';
import { useSound } from '../../../../../../site/sound';
import { getGenres } from '../api';
import { clipArt } from '../art';
import { DEMO_CLIPS, RECORDED, recordedFor, type Clip } from '../clips';
import { grabFrames } from '../frames';
import { NO_MATCH, genreOf, matchedWords, reduceAPIresponseToOneArray } from '../match';
import { FrameStrip } from '../ui/FrameStrip';
import { Jukebox } from '../ui/Jukebox';
import { ObservationWindow, type AudioState, type WindowHandle } from '../ui/ObservationWindow';
import type { AnalyzeResponse, Genre, Song } from '../../shared/types';

type Mode = 'recorded' | 'live';

interface Source {
	src: string;
	/** "Demo clip: Dunes", "Your file: holiday.mp4", "Link: https://…", already in the page's language. */
	label: string;
}

type Phase = 'idle' | 'frames' | 'asking' | 'done' | 'error';

interface Problem {
	/** Which part of the form the problem belongs to. */
	field: 'key' | 'video' | 'none';
	title: string;
	fix: string;
	/** The API's own words, when they add something. */
	detail?: string;
}

/** Turns a failed run into what happened and how to fix it. The key is never part of any message. */
type T = Translator<typeof messages.en>['t'];

function problemFrom(err: unknown, t: T): Problem {
	const code = (err as { code?: string } | null)?.code;
	const message = err instanceof Error ? err.message : String(err);
	switch (code) {
		case 'auth':
			return {
				field: 'key',
				title: t('problem.authTitle'),
				fix: t('problem.authFix'),
			};
		case 'rate_limit':
			return {
				field: 'none',
				title: t('problem.rateTitle'),
				fix: t('problem.rateFix'),
			};
		case 'network':
			return {
				field: 'none',
				title: t('problem.networkTitle'),
				fix: t('problem.networkFix'),
			};
		case 'input':
			return { field: 'video', title: t('problem.inputTitle'), fix: t('problem.inputFix'), detail: message };
		default:
			return {
				field: 'none',
				title: t('problem.otherTitle'),
				fix: t('problem.otherFix'),
				detail: message,
			};
	}
}

interface Analysis {
	result: AnalyzeResponse;
	genre: string;
	model?: string;
	recordedAt?: string;
}

/** The result board: the genre, the words that chose it, and the frame count. */
function analysisRows(a: Analysis, t: T, format: Formatters): BoardRow[] {
	const words = matchedWords(a.result, a.genre);
	const rows: BoardRow[] = [
		{ label: t('board.genre'), value: a.genre === NO_MATCH ? t('board.noMatch') : a.genre, tone: a.genre === NO_MATCH ? 'warn' : 'ok' },
		{ label: t('board.because'), value: words.length ? words.join(', ') : t('board.noWordsRow') },
		{ label: t('board.frames'), value: format.number(a.result.frames.length), mono: true },
	];
	if (a.model) rows.push({ label: t('board.model'), value: a.model, mono: true });
	if (a.recordedAt) rows.push({ label: t('board.recorded'), value: a.recordedAt, mono: true });
	return rows;
}

function Seen({ analysis }: { analysis: Analysis }) {
	const { t } = useT(messages);
	return (
		<details className="vm-seen">
			<summary>{t('board.seen')}</summary>
			<p>{reduceAPIresponseToOneArray(analysis.result).join(', ')}</p>
		</details>
	);
}

/** The two-way switch at the top of the car: Recorded demo or Use your own key. */
function ModeSwitch({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
	const { t } = useT(messages);
	return (
		<div className="vm-switch" role="group" aria-label={t('mode.label')}>
			<button type="button" id="mode-recorded" className="vm-switch__side" aria-pressed={mode === 'recorded'} onClick={() => onChange('recorded')}>
				<span className="vm-switch__name">{t('mode.recorded')}</span>
				<span className="vm-switch__sub">{t('mode.recordedSub')}</span>
			</button>
			<button type="button" id="mode-live" className="vm-switch__side" aria-pressed={mode === 'live'} onClick={() => onChange('live')}>
				<span className="vm-switch__name">{t('mode.live')}</span>
				<span className="vm-switch__sub">{t('mode.liveSub')}</span>
			</button>
		</div>
	);
}

/** A demo clip as a film-strip ticket. */
function ClipTicket({ clip, chosen, onChoose, verb }: { clip: Clip; chosen: boolean; onChoose: () => void; verb: string }) {
	const { t } = useT(messages);
	return (
		<button type="button" className="vm-clip" aria-pressed={chosen} onClick={onChoose}>
			<Sprite art={clipArt[clip.id]} scale={3} className="vm-clip__art" />
			<span className="vm-clip__text">
				<span className="vm-clip__name">
					<span className="ps-visually-hidden">{verb} </span>
					{t(`clips.${clip.id}.name`)}
				</span>
				<span className="vm-clip__scene">{t(`clips.${clip.id}.scene`)}</span>
			</span>
			<span className="vm-clip__length">
				<span className="ps-visually-hidden">, </span>
				{clip.length}
			</span>
		</button>
	);
}

const Match = () => {
	const { t, rich, format } = useT(messages);
	const { play } = useSound();
	const reduced = useReducedMotion();
	const windowRef = useRef<WindowHandle>(null);
	const keyRef = useRef<HTMLInputElement>(null);
	const urlRef = useRef<HTMLInputElement>(null);
	const fileRef = useRef<HTMLInputElement>(null);
	const objectUrl = useRef<string | null>(null);
	const run = useRef(0);

	const [mode, setMode] = useState<Mode>('recorded');
	const [genres, setGenres] = useState<Genre[] | null>(null);
	const [genresError, setGenresError] = useState('');

	// Recorded demo
	const [clip, setClip] = useState<Clip | null>(null);

	// Your own key: the key lives in this component's state only, so it is gone on leave or reload.
	const [apiKey, setApiKey] = useState('');
	const [showKey, setShowKey] = useState(false);
	const [link, setLink] = useState('');
	const [source, setSource] = useState<Source | null>(null);
	const [phase, setPhase] = useState<Phase>('idle');
	const [frames, setFrames] = useState<string[]>([]);
	const [problem, setProblem] = useState<Problem | null>(null);
	const [runId, setRunId] = useState(0);

	// Shared: the analysis on the board and the jukebox
	const [analysis, setAnalysis] = useState<Analysis | null>(null);
	const [genre, setGenre] = useState('');
	const [song, setSong] = useState<string>();
	const [songError, setSongError] = useState(false);
	const [audioState, setAudioState] = useState<AudioState>('stopped');
	const [playRequest, setPlayRequest] = useState(0);
	const [autoPlay, setAutoPlay] = useState(false);

	useEffect(() => {
		getGenres()
			.then(setGenres)
			.catch((e: Error) => setGenresError(e.message));
	}, []);

	// Drop the object URL of an uploaded file when the page goes.
	useEffect(
		() => () => {
			if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
		},
		[],
	);

	const clearResult = () => {
		windowRef.current?.stop();
		run.current++;
		setAnalysis(null);
		setGenre('');
		setSong(undefined);
		setSongError(false);
		setFrames([]);
		setProblem(null);
		setPhase('idle');
	};

	const switchMode = (next: Mode) => {
		if (next === mode) return;
		clearResult();
		setClip(null);
		setSource(null);
		setMode(next);
		play('cartridge');
	};

	const chooseClip = (c: Clip) => {
		clearResult();
		setClip(c);
		setAutoPlay(!reduced);
		play('tap');
		const saved = recordedFor(c.file);
		if (saved) {
			const g = genreOf(saved);
			setAnalysis({ result: saved, genre: g, model: saved.model, recordedAt: saved.recordedAt });
			if (g !== NO_MATCH) setGenre(g);
		}
	};

	const chooseSource = (s: Source) => {
		clearResult();
		setSource(s);
		setAutoPlay(false);
	};

	const onLink = (e: FormEvent) => {
		e.preventDefault();
		const url = link.trim();
		if (!/^https?:\/\/\S+$/i.test(url)) {
			setProblem({ field: 'video', title: t('problem.notLinkTitle'), fix: t('problem.notLinkFix') });
			urlRef.current?.focus();
			return;
		}
		chooseSource({ src: url, label: t('match.linkLabel', { url }) });
	};

	const onFile = (file: File | undefined) => {
		if (!file) return;
		if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
		objectUrl.current = URL.createObjectURL(file);
		chooseSource({ src: objectUrl.current, label: t('match.fileLabel', { name: file.name }) });
	};

	// Your own key: six frames are grabbed in this tab and sent, with the key, to Anthropic's API only.
	const matchMusic = async () => {
		const key = apiKey.trim();
		if (!key) {
			setProblem({ field: 'key', title: t('problem.noKeyTitle'), fix: t('problem.noKeyFix') });
			keyRef.current?.focus();
			return;
		}
		if (!source) {
			setProblem({ field: 'video', title: t('problem.noVideoTitle'), fix: t('problem.noVideoFix') });
			return;
		}
		const id = ++run.current;
		windowRef.current?.stop();
		setProblem(null);
		setAnalysis(null);
		setGenre('');
		setSong(undefined);
		setFrames([]);
		setPhase('frames');

		let grabbed: string[];
		try {
			grabbed = await grabFrames(source.src);
		} catch (err) {
			if (id !== run.current) return;
			setProblem({ field: 'video', title: t('problem.unreadableTitle'), fix: err instanceof Error ? err.message : String(err) });
			setPhase('error');
			return;
		}
		if (id !== run.current) return;
		setFrames(grabbed);
		setPhase('asking');

		try {
			let analyzeWithKey: typeof import('../analyze-browser').analyzeWithKey;
			try {
				({ analyzeWithKey } = await import('../analyze-browser'));
			} catch {
				throw Object.assign(new Error(t('problem.clientLoad')), { code: 'network' });
			}
			const result = await analyzeWithKey(key, grabbed);
			if (id !== run.current) return;
			const g = genreOf(result);
			setAnalysis({ result, genre: g });
			setRunId(id);
			if (g !== NO_MATCH) setGenre(g);
			setPhase('done');
			play('bell');
		} catch (err) {
			if (id !== run.current) return;
			setProblem(problemFrom(err, t));
			setPhase('error');
		}
	};

	const playSong = (s: Song) => {
		setSongError(false);
		setSong(s.url);
		setPlayRequest(n => n + 1);
	};

	const busy = phase === 'frames' || phase === 'asking';
	const video = mode === 'recorded' ? clip?.url : source?.src;
	const videoLabel = mode === 'recorded' ? (clip ? t('match.clipLabel', { name: t(`clips.${clip.id}.name`) }) : undefined) : source?.label;
	const clipName = (c: Clip) => t(`clips.${c.id}.name`);
	const keyProblem = problem?.field === 'key' ? problem : null;
	const videoProblem = problem?.field === 'video' ? problem : null;
	const otherProblem = problem?.field === 'none' ? problem : null;

	return (
		<div className="vm-page vm-page--match">
			<ModeSwitch mode={mode} onChange={switchMode} />

			<Console title={t('match.console')} aside={<SourceTag source={mode === 'recorded' ? 'recorded' : 'own-key'} />} className="vm-car">
				<div className="vm-car__grid">
					<div className="vm-car__controls">
						{mode === 'recorded' ? (
							<div id="recorded-panel" className="vm-panel">
								<p className="vm-lede">{t('match.recordedLede')}</p>
								<ul className="vm-clips" aria-label={t('clips.label')}>
									{DEMO_CLIPS.map(c => (
										<li key={c.file}>
											<ClipTicket clip={c} chosen={clip?.file === c.file} onChoose={() => chooseClip(c)} verb={t('clips.play')} />
										</li>
									))}
								</ul>
							</div>
						) : (
							<div id="live-panel" className="vm-panel">
								<div className={`ps-k-field vm-key ${keyProblem ? 'is-invalid' : ''}`}>
									<label className="ps-k-field__label" htmlFor="api-key">
										{t('match.keyLabel')}
									</label>
									<div className="vm-key__row">
										<input
											ref={keyRef}
											id="api-key"
											className="ps-k-input ps-k-input--mono vm-key__input"
											type={showKey ? 'text' : 'password'}
											autoComplete="off"
											autoCorrect="off"
											autoCapitalize="off"
											spellCheck={false}
											data-1p-ignore=""
											data-lpignore="true"
											data-bwignore=""
											data-form-type="other"
											placeholder="sk-ant-…"
											value={apiKey}
											aria-describedby={`key-declaration${keyProblem ? ' key-error' : ''}`}
											aria-invalid={keyProblem ? true : undefined}
											onChange={e => {
												setApiKey(e.target.value);
												if (keyProblem) setProblem(null);
											}}
										/>
										<button type="button" className="vm-key__show" aria-pressed={showKey} onClick={() => setShowKey(s => !s)}>
											{showKey ? t('match.hide') : t('match.show')}
											<span className="ps-visually-hidden">{t('match.keyWord')}</span>
										</button>
									</div>
									<p className="vm-declaration" id="key-declaration">
										{rich('match.declaration', { strong: c => <strong>{c}</strong> })}
									</p>
									{keyProblem && (
										<p className="ps-k-field__error" id="key-error" role="alert">
											<span aria-hidden="true" className="ps-k-field__error-mark" />
											<span>
												{keyProblem.title} {keyProblem.fix}
											</span>
										</p>
									)}
								</div>

								<fieldset className="vm-source" aria-describedby={videoProblem ? 'video-error' : undefined}>
									<legend className="ps-k-field__label">{t('match.video')}</legend>
									<ul className="vm-clips vm-clips--compact" aria-label={t('clips.label')}>
										{DEMO_CLIPS.map(c => (
											<li key={c.file}>
												<ClipTicket
													clip={c}
													chosen={source?.src === c.url}
													onChoose={() => chooseSource({ src: c.url, label: t('match.clipLabel', { name: clipName(c) }) })}
													verb={t('clips.use')}
												/>
											</li>
										))}
									</ul>
									<form className="vm-link" onSubmit={onLink} noValidate>
										<Field id="video-url" label={t('match.linkField')} hint={t('match.linkHint')}>
											{p => (
												<TextInput
													{...p}
													ref={urlRef}
													mono
													type="url"
													inputMode="url"
													autoComplete="off"
													spellCheck={false}
													placeholder="https://example.com/clip.mp4"
													value={link}
													onChange={e => setLink(e.target.value)}
												/>
											)}
										</Field>
										<PressButton type="submit">{t('match.loadLink')}</PressButton>
									</form>
									<div className="vm-upload">
										<input
											ref={fileRef}
											type="file"
											accept="video/*"
											className="ps-visually-hidden"
											tabIndex={-1}
											aria-hidden="true"
											onChange={e => {
												onFile(e.target.files?.[0]);
												e.target.value = '';
											}}
										/>
										<PressButton onClick={() => fileRef.current?.click()}>{t('match.upload')}</PressButton>
										<p className="vm-upload__note">{t('match.uploadNote')}</p>
									</div>
									{videoProblem && (
										<p className="ps-k-field__error vm-source__error" id="video-error" role="alert">
											<span aria-hidden="true" className="ps-k-field__error-mark" />
											<span>
												{videoProblem.title} {videoProblem.fix}
												{videoProblem.detail && <code className="vm-detail">{videoProblem.detail}</code>}
											</span>
										</p>
									)}
								</fieldset>

								<div className="vm-go">
									<PressButton variant="primary" id="match-music" busy={busy} onClick={() => void matchMusic()}>
										{t('match.go')}
									</PressButton>
									<p className="vm-go__chosen">{source ? source.label : t('match.noVideo')}</p>
								</div>
							</div>
						)}
					</div>

					<div className="vm-car__view">
						<ObservationWindow
							ref={windowRef}
							video={video}
							videoLabel={videoLabel}
							audio={song}
							autoPlay={autoPlay}
							playRequest={playRequest}
							onAudioError={() => {
								setSongError(true);
								setAudioState('stopped');
							}}
							onAudioState={setAudioState}
							idle={mode === 'recorded' ? t('match.idleRecorded') : t('match.idleLive')}
						/>

						{mode === 'live' && (
							<div className="vm-run">
								{phase !== 'idle' && (phase !== 'error' || frames.length > 0) && <FrameStrip frames={frames} />}
								<div className="vm-run__status" aria-live="polite">
									{phase === 'frames' ? (
										<StatusLamp state="working">{t('match.grabbing')}</StatusLamp>
									) : phase === 'asking' ? (
										<StatusLamp state="working">{t('match.asking', { count: frames.length })}</StatusLamp>
									) : phase === 'done' && analysis ? (
										<StatusLamp state={analysis.genre === NO_MATCH ? 'warn' : 'ok'}>
											{analysis.genre === NO_MATCH ? t('match.noGenre') : t('match.matched', { genre: analysis.genre })}
										</StatusLamp>
									) : phase === 'error' ? (
										<StatusLamp state="error">{t('match.failed', { title: problem?.title ?? '' })}</StatusLamp>
									) : (
										<StatusLamp state="idle">{t('match.ready')}</StatusLamp>
									)}
								</div>
							</div>
						)}

						{otherProblem && (
							<div className="vm-problem" id="live-error">
								<p className="vm-problem__title">{otherProblem.title}</p>
								<p className="vm-problem__fix">{otherProblem.fix}</p>
								{otherProblem.detail && <code className="vm-detail">{otherProblem.detail}</code>}
							</div>
						)}

						{mode === 'recorded' ? (
							analysis ? (
								<div className="vm-result" id="recorded-info">
									<DepartureBoard title={t('match.recordedTitle')} rows={analysisRows(analysis, t, format)} flipKey={clip?.file} />
									<Seen analysis={analysis} />
								</div>
							) : (
								<div className="vm-logbook" id={RECORDED.length === 0 ? 'no-recorded' : 'recorded-missing'}>
									<p className="vm-logbook__stamp">{t('match.noRecording')}</p>
									<p className="vm-logbook__text">
										{RECORDED.length === 0
											? t('match.noneKept')
											: t('match.noneSaved', { name: clip ? clipName(clip) : t('match.thisClip') })}
									</p>
									<p className="vm-logbook__text">
										{rich('match.tryLive', {
											link: c => (
												<button type="button" className="vm-inline-link" onClick={() => switchMode('live')}>
													{c}
												</button>
											),
										})}
									</p>
								</div>
							)
						) : analysis ? (
							<div className="vm-result" id="live-result">
								<DepartureBoard title={t('match.liveTitle')} rows={analysisRows(analysis, t, format)} flipKey={runId} />
								<Seen analysis={analysis} />
								{analysis.genre === NO_MATCH && (
									<p className="vm-note">{t('match.noWords')}</p>
								)}
							</div>
						) : null}
					</div>
				</div>
			</Console>

			<Jukebox
				genres={genres}
				genresError={genresError}
				genre={genre}
				matched={analysis && analysis.genre !== NO_MATCH ? analysis.genre : undefined}
				onGenre={g => {
					setGenre(g);
					play('tap');
				}}
				current={song}
				state={audioState}
				songError={songError}
				onPlay={playSong}
				onStop={() => windowRef.current?.stop()}
				withFilm={Boolean(video)}
			/>
		</div>
	);
};

export default Match;
