import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { Sprite } from '../../../../site/art/Sprite';
import { DjScene, type Hit } from './DjScene';
import { kits, type Kit, type Pad } from './kits';
import { padIcons } from './padIcons';
import { useT } from '../../../../site/i18n';
import { messages } from './i18n';

const tones = ['butter', 'mint', 'peach'] as const;

function useMedia(query: string): boolean {
	return useSyncExternalStore(
		cb => {
			const mq = window.matchMedia(query);
			mq.addEventListener('change', cb);
			return () => mq.removeEventListener('change', cb);
		},
		() => window.matchMedia(query).matches,
		() => false,
	);
}

function isTyping(target: EventTarget | null): boolean {
	const el = target as HTMLElement | null;
	if (!el || !el.tagName) return false;
	if (el.isContentEditable || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') return true;
	return el.tagName === 'INPUT' && !['range', 'checkbox', 'radio', 'button'].includes((el as HTMLInputElement).type);
}

/**
 * The sampler. freeCodeCamp's contract is kept: #drum-machine, #display, nine .drum-pad elements whose
 * inner text is their key, each holding an <audio class="clip"> with that key as its id. Pads always
 * sound when struck (it is an explicit request for sound); the header's Sound switch is for interface
 * sounds only.
 */
export default function DrumMachine() {
	const [kitId, setKitId] = useState<Kit['id']>(kits[0].id);
	const [volume, setVolume] = useState(0.7);
	const [power, setPower] = useState(true);
	const { t, rich, format } = useT(messages);
	const [displayState, setDisplayState] = useState<{ kind: 'ready' | 'on' | 'off' | 'volume' | 'pad'; value?: number; pad?: Pad }>({ kind: 'ready' });
	const [hit, setHit] = useState<Hit>({ n: 0, pad: 0 });
	const compact = useMedia('(max-width: 640px)');
	const padName = (pad: Pad) => (pad.note ? t('piano', { note: pad.note }) : t(`drums.${pad.id}` as 'drums.kick'));
	const display =
		displayState.kind === 'pad'
			? padName(displayState.pad!)
			: displayState.kind === 'volume'
				? t('display.volume', { value: format.number(displayState.value!) })
				: t(`display.${displayState.kind}` as 'display.ready');
	const kit = kits.find(k => k.id === kitId)!;
	const padRefs = useRef<(HTMLButtonElement | null)[]>([]);
	const timers = useRef<number[]>([]);
	const state = useRef({ power, volume, kit });
	state.current = { power, volume, kit };

	const strike = useCallback((index: number) => {
		const { power, volume, kit } = state.current;
		if (!power) return;
		const pad: Pad = kit.pads[index];
		const button = padRefs.current[index];
		const audio = button?.querySelector<HTMLAudioElement>('audio.clip');
		if (!button || !audio) return;
		// One voice per pad: a repeat strike restarts the clip instead of stacking a second copy.
		audio.pause();
		audio.currentTime = 0;
		audio.volume = volume;
		audio.preservesPitch = false;
		audio.playbackRate = pad.rate ?? 1;
		void audio.play().catch(() => {});
		setDisplayState({ kind: 'pad', pad });
		setHit(h => ({ n: h.n + 1, pad: index }));
		// Down 4 px at once, back up within 140 ms.
		window.clearTimeout(timers.current[index]);
		button.dataset.hit = '';
		timers.current[index] = window.setTimeout(() => delete button.dataset.hit, 70);
	}, []);

	useEffect(() => {
		const onKey = (e: KeyboardEvent) => {
			if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return;
			const index = state.current.kit.pads.findIndex(p => p.key === e.key.toUpperCase());
			if (index >= 0) {
				e.preventDefault();
				strike(index);
			}
		};
		const pending = timers.current;
		document.addEventListener('keydown', onKey);
		return () => {
			document.removeEventListener('keydown', onKey);
			pending.forEach(id => window.clearTimeout(id));
		};
	}, [strike]);

	const changeVolume = (value: number) => {
		if (!power) return;
		setVolume(value);
		setDisplayState({ kind: 'volume', value: Math.round(value * 100) });
	};

	const togglePower = () => {
		setDisplayState({ kind: power ? 'off' : 'on' });
		setPower(!power);
	};

	return (
		<main className="dm">
			<div id="drum-machine" className="dm-console" data-power={power ? 'on' : 'off'}>
				<span className="dm-screw dm-screw--tl" aria-hidden="true" />
				<span className="dm-screw dm-screw--tr" aria-hidden="true" />
				<span className="dm-screw dm-screw--bl" aria-hidden="true" />
				<span className="dm-screw dm-screw--br" aria-hidden="true" />

				<div className="dm-stage">
					<div
						className="dm-scene-frame"
						role="img"
						aria-label={t('scene')}
					>
						<DjScene hit={hit} compact={compact} />
					</div>
					<div className="dm-controls">
						<div className="dm-readout">
							<span className="dm-readout__label" id="dm-last-hit">
								{t('display.last')}
							</span>
							<div id="display" role="group" aria-labelledby="dm-last-hit">
								<p>{display}</p>
							</div>
						</div>
						<label className="dm-field">
							<span>{t('kit.label')}</span>
							<select value={kitId} onChange={e => setKitId(e.target.value as Kit['id'])} disabled={!power}>
								{kits.map(k => (
									<option key={k.id} value={k.id}>
										{t(`kit.${k.id}` as 'kit.station')}
									</option>
								))}
							</select>
						</label>
						<label className="dm-field dm-field--volume">
							<span>{t('volume')}</span>
							<input
								type="range"
								name="volume"
								id="range"
								min="0"
								max="1"
								step="0.01"
								value={volume}
								disabled={!power}
								onChange={e => changeVolume(parseFloat(e.target.value))}
								style={{ '--fill': `${volume * 100}%` } as CSSProperties}
							/>
						</label>
						<button type="button" id="power" className="dm-power" aria-pressed={power} onClick={togglePower}>
							<span className="dm-power__lamp" aria-hidden="true" />
							{t('power')}
						</button>
					</div>
				</div>

				<div id="pad" className="dm-pads">
					{kit.pads.map((pad, i) => (
						<button
							key={`${kit.id}-${pad.key}`}
							ref={el => {
								padRefs.current[i] = el;
							}}
							type="button"
							className="drum-pad dm-pad"
							id={pad.id}
							data-tone={tones[((i % 3) + Math.floor(i / 3)) % 3]}
							data-label={pad.note ?? padName(pad)}
							aria-label={t('pad', { name: padName(pad), key: pad.key })}
							aria-keyshortcuts={pad.key}
							disabled={!power}
							onPointerDown={e => {
								if (e.button === 0) strike(i);
							}}
							// Keyboard activation and scripted clicks (freeCodeCamp's tests) arrive with detail 0;
							// a pointer click was already played on pointerdown.
							onClick={e => {
								if (e.detail === 0) strike(i);
							}}
						>
							<span className="dm-pad__key">{pad.key}</span>
							<span className="dm-pad__icon" aria-hidden="true">
								<Sprite art={padIcons[pad.icon]} scale={3} />
							</span>
							<audio className="clip" id={pad.key} src={pad.src} preload="auto" />
						</button>
					))}
				</div>
			</div>
			<p className="dm-help">{rich('help', { kbd: c => <kbd>{c}</kbd> })}</p>
		</main>
	);
}
