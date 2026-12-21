import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

/**
 * Interface sounds: off by default, unlocked on a user action, muted immediately, preference kept in
 * localStorage. Short triangle tones and filtered noise, quieter than any project's own audio.
 * There are no hover sounds. Project audio that the visitor asks for explicitly (a drum pad) does not
 * go through this switch.
 */

const STORAGE_KEY = 'pixel-station:sound';
const MAX_GAIN = 0.12;

export type Cue =
	| 'on'
	| 'open'
	| 'tap'
	| 'bell'
	| 'chirp'
	| 'stamp'
	| 'cartridge'
	| 'pin'
	| 'chisel'
	| 'dial-ok'
	| 'dial-no'
	| 'till'
	| 'punch'
	| 'flap';

interface Tone {
	type: OscillatorType | 'noise';
	/** Start and end frequency (Hz); for noise, the high-pass cutoff. */
	from: number;
	to?: number;
	duration: number;
	gain?: number;
	delay?: number;
}

const cues: Record<Cue, Tone[]> = {
	on: [
		{ type: 'triangle', from: 523, duration: 0.09 },
		{ type: 'triangle', from: 784, duration: 0.14, delay: 0.08 },
	],
	open: [{ type: 'triangle', from: 392, to: 523, duration: 0.1, gain: 0.7 }],
	tap: [{ type: 'noise', from: 2400, duration: 0.03, gain: 0.5 }],
	bell: [
		{ type: 'triangle', from: 523, duration: 0.19 },
		{ type: 'triangle', from: 784, duration: 0.45, delay: 0.16 },
	],
	chirp: [
		{ type: 'square', from: 1760, to: 2200, duration: 0.035, gain: 0.25 },
		{ type: 'square', from: 2200, to: 1980, duration: 0.03, gain: 0.25, delay: 0.05 },
	],
	stamp: [
		{ type: 'noise', from: 600, duration: 0.05, gain: 0.9 },
		{ type: 'triangle', from: 140, to: 70, duration: 0.07, gain: 0.8 },
	],
	cartridge: [
		{ type: 'noise', from: 3200, duration: 0.02, gain: 0.7 },
		{ type: 'noise', from: 1800, duration: 0.025, gain: 0.6, delay: 0.045 },
	],
	pin: [{ type: 'triangle', from: 880, to: 440, duration: 0.12, gain: 0.7 }],
	// Roman numerals: a 25 ms filtered-noise tick of the chisel.
	chisel: [{ type: 'noise', from: 3600, duration: 0.025, gain: 0.6 }],
	// Payphone: two short rising tones for a valid number, one low tone for an invalid one.
	'dial-ok': [
		{ type: 'triangle', from: 660, duration: 0.07, gain: 0.8 },
		{ type: 'triangle', from: 880, duration: 0.09, gain: 0.8, delay: 0.09 },
	],
	'dial-no': [{ type: 'triangle', from: 220, duration: 0.16, gain: 0.8 }],
	// Till: a bright two-tone bell when the drawer opens.
	till: [
		{ type: 'triangle', from: 1320, duration: 0.08, gain: 0.7 },
		{ type: 'triangle', from: 1760, duration: 0.22, gain: 0.6, delay: 0.07 },
	],
	// Ticket punch: one dry noise click.
	punch: [
		{ type: 'noise', from: 1400, duration: 0.035, gain: 0.8 },
		{ type: 'noise', from: 4000, duration: 0.015, gain: 0.5, delay: 0.03 },
	],
	// Split-flap board: three 8 ms noise ticks.
	flap: [
		{ type: 'noise', from: 2600, duration: 0.008, gain: 0.6 },
		{ type: 'noise', from: 2600, duration: 0.008, gain: 0.6, delay: 0.03 },
		{ type: 'noise', from: 2600, duration: 0.008, gain: 0.6, delay: 0.06 },
	],
};

let noiseBuffer: AudioBuffer | null = null;

function playTones(ctx: AudioContext, tones: Tone[]) {
	for (const tone of tones) {
		const t = ctx.currentTime + (tone.delay ?? 0);
		const gain = ctx.createGain();
		const peak = MAX_GAIN * (tone.gain ?? 1);
		// A 4 ms attack instead of a jump from silence, so tones start without a click.
		gain.gain.setValueAtTime(0.0001, t);
		gain.gain.exponentialRampToValueAtTime(peak, t + 0.004);
		gain.gain.exponentialRampToValueAtTime(0.0001, t + tone.duration);
		gain.connect(ctx.destination);
		let source: AudioScheduledSourceNode;
		if (tone.type === 'noise') {
			if (!noiseBuffer || noiseBuffer.sampleRate !== ctx.sampleRate) {
				noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
				const data = noiseBuffer.getChannelData(0);
				for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
			}
			const noise = ctx.createBufferSource();
			noise.buffer = noiseBuffer;
			const filter = ctx.createBiquadFilter();
			filter.type = 'highpass';
			filter.frequency.value = tone.from;
			noise.connect(filter).connect(gain);
			source = noise;
		} else {
			const osc = ctx.createOscillator();
			osc.type = tone.type;
			osc.frequency.setValueAtTime(tone.from, t);
			if (tone.to) osc.frequency.exponentialRampToValueAtTime(tone.to, t + tone.duration * 0.6);
			osc.connect(gain);
			source = osc;
		}
		source.start(t);
		source.stop(t + tone.duration + 0.02);
	}
}

interface SoundApi {
	enabled: boolean;
	toggle: () => void;
	play: (cue: Cue) => void;
}

const SoundContext = createContext<SoundApi>({ enabled: false, toggle: () => {}, play: () => {} });

function readPreference(): boolean {
	try {
		return localStorage.getItem(STORAGE_KEY) === 'on';
	} catch {
		return false;
	}
}

export function SoundProvider({ children }: { children: ReactNode }) {
	const [enabled, setEnabled] = useState(readPreference);
	const ctxRef = useRef<AudioContext | null>(null);
	const enabledRef = useRef(enabled);
	enabledRef.current = enabled;

	const unlock = useCallback(() => {
		if (!ctxRef.current) {
			const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
			if (!Ctor) return null;
			ctxRef.current = new Ctor();
		}
		if (ctxRef.current.state === 'suspended') void ctxRef.current.resume();
		return ctxRef.current;
	}, []);

	// A remembered "on" still needs a user gesture before the browser lets audio start.
	useEffect(() => {
		if (!enabled) return;
		const onGesture = () => unlock();
		window.addEventListener('pointerdown', onGesture, { once: true });
		window.addEventListener('keydown', onGesture, { once: true });
		return () => {
			window.removeEventListener('pointerdown', onGesture);
			window.removeEventListener('keydown', onGesture);
		};
	}, [enabled, unlock]);

	const play = useCallback(
		(cue: Cue) => {
			if (!enabledRef.current) return;
			const ctx = unlock();
			if (ctx) playTones(ctx, cues[cue]);
		},
		[unlock],
	);

	const toggle = useCallback(() => {
		const next = !enabledRef.current;
		enabledRef.current = next;
		setEnabled(next);
		try {
			localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off');
		} catch {
			/* private mode: the choice lasts for this visit */
		}
		if (next) {
			const ctx = unlock();
			if (ctx) playTones(ctx, cues.on);
		} else {
			// Mute takes effect at once, cutting any tone still ringing.
			void ctxRef.current?.suspend();
		}
	}, [unlock]);

	const api = useMemo(() => ({ enabled, toggle, play }), [enabled, toggle, play]);
	return <SoundContext.Provider value={api}>{children}</SoundContext.Provider>;
}

export function useSound(): SoundApi {
	return useContext(SoundContext);
}
