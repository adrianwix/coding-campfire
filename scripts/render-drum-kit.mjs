// Renders the Drum Machine's "Station beats" kit to WAV files, from the same voice recipes as the
// Coding Campfire sound study (design/pixel-station/pixel-station-flow.html). The noise is seeded, so a
// re-render produces identical files.
//
//   node scripts/render-drum-kit.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RATE = 44100;
const out = join(dirname(fileURLToPath(import.meta.url)), '../src/projects/03-front-end/drum-machine/media/station');

let seed = 20180601;
const random = () => {
	seed = (seed + 0x6d2b79f5) >>> 0;
	let t = seed;
	t = Math.imul(t ^ (t >>> 15), t | 1);
	t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** RBJ high-pass biquad, Q = 1/√2. */
function highpass(cutoff) {
	const w = (2 * Math.PI * cutoff) / RATE;
	const alpha = Math.sin(w) / (2 * Math.SQRT1_2);
	const cos = Math.cos(w);
	const a0 = 1 + alpha;
	const b0 = (1 + cos) / 2 / a0, b1 = -(1 + cos) / a0, b2 = b0;
	const a1 = (-2 * cos) / a0, a2 = (1 - alpha) / a0;
	let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
	return x => {
		const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
		x2 = x1; x1 = x; y2 = y1; y1 = y;
		return y;
	};
}

/** Adds one note to `buf`, like the study's note(a, b, d, type, v, delay). */
function note(buf, a, b, d, type = 'sine', v = 0.23, delay = 0) {
	const start = Math.round(delay * RATE);
	const n = Math.round(d * RATE);
	const attack = Math.round(0.002 * RATE); // ramp in, so no hit starts with a click
	const filter = type === 'noise' ? highpass(a) : null;
	let phase = 0;
	for (let i = 0; i < n && start + i < buf.length; i++) {
		const t = i / RATE;
		// Gain: v, falling exponentially to 0.0001 at d.
		let gain = v * Math.pow(0.0001 / v, t / d);
		if (i < attack) gain *= i / attack;
		let s;
		if (filter) s = filter(random() * 2 - 1);
		else {
			const glide = Math.min(t / (d * 0.55), 1);
			const f = b > 0 ? a * Math.pow(b / a, glide) : a;
			phase = (phase + f / RATE) % 1;
			if (type === 'sine') s = Math.sin(2 * Math.PI * phase);
			else if (type === 'triangle') s = 1 - 4 * Math.abs(phase - 0.5);
			else s = phase < 0.5 ? 1 : -1;
		}
		buf[start + i] += s * gain;
	}
}

const voices = {
	kick: [0.4, buf => note(buf, 175, 42, 0.38, 'sine', 0.8)],
	snare: [0.26, buf => { note(buf, 180, 105, 0.16); note(buf, 900, 0, 0.24, 'noise', 0.55); }],
	clap: [0.2, buf => [0, 0.021, 0.042].forEach(t => note(buf, 1300, 0, 0.13, 'noise', 0.48, t))],
	hihat: [0.12, buf => note(buf, 6800, 0, 0.1, 'noise', 0.55)],
	tom: [0.38, buf => note(buf, 265, 95, 0.36, 'triangle', 0.65)],
	rim: [0.08, buf => note(buf, 590, 410, 0.065, 'square')],
	crash: [0.88, buf => note(buf, 3400, 0, 0.86, 'noise', 0.45)],
	bell: [0.62, buf => [880, 1320].forEach(f => note(buf, f, f, 0.6))],
	ride: [0.5, buf => { note(buf, 6300, 0, 0.48, 'noise', 0.38); note(buf, 2110, 2110, 0.27, 'sine', 0.09); }],
};

function wav(samples) {
	const data = Buffer.alloc(samples.length * 2);
	samples.forEach((s, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s)) * 32767), i * 2));
	const header = Buffer.alloc(44);
	header.write('RIFF', 0);
	header.writeUInt32LE(36 + data.length, 4);
	header.write('WAVE', 8);
	header.write('fmt ', 12);
	header.writeUInt32LE(16, 16);
	header.writeUInt16LE(1, 20); // PCM
	header.writeUInt16LE(1, 22); // mono
	header.writeUInt32LE(RATE, 24);
	header.writeUInt32LE(RATE * 2, 28);
	header.writeUInt16LE(2, 32);
	header.writeUInt16LE(16, 34);
	header.write('data', 36);
	header.writeUInt32LE(data.length, 40);
	return Buffer.concat([header, data]);
}

const rendered = Object.entries(voices).map(([name, [seconds, render]]) => {
	const buf = new Float32Array(Math.round(seconds * RATE));
	render(buf);
	return [name, buf];
});
// One gain for the whole kit, so the voices keep the study's balance; the loudest peaks at -1 dBFS.
const peak = Math.max(...rendered.map(([, buf]) => buf.reduce((m, s) => Math.max(m, Math.abs(s)), 0)));
const gain = 0.89 / peak;
mkdirSync(out, { recursive: true });
for (const [name, buf] of rendered) {
	const samples = buf.map(s => s * gain);
	writeFileSync(join(out, `${name}.wav`), wav(samples));
	console.log(`${name}.wav  ${(samples.length / RATE).toFixed(2)} s`);
}
