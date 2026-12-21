// Renders the Pomodoro's arrival bell (#beep): two soft triangle notes, C5 then G5, the same
// recipe as the Coding Campfire "bell" cue, long enough (1.4 s) for freeCodeCamp's #beep check.
//
//   node src/projects/03-front-end/pomodoro-clock/scripts/render-bell.mjs
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RATE = 44100;
const buf = new Float32Array(Math.round(1.4 * RATE));
function note(freq, start, dur, peak) {
	const s0 = Math.round(start * RATE);
	const n = Math.round(dur * RATE);
	const attack = Math.round(0.006 * RATE);
	let phase = 0;
	for (let i = 0; i < n && s0 + i < buf.length; i++) {
		const t = i / RATE;
		let gain = peak * Math.pow(0.0001 / peak, t / dur);
		if (i < attack) gain *= i / attack;
		phase = (phase + freq / RATE) % 1;
		buf[s0 + i] += (1 - 4 * Math.abs(phase - 0.5)) * gain;
	}
}
note(523.25, 0, 0.5, 0.5);
note(783.99, 0.18, 1.2, 0.5);
const data = Buffer.alloc(buf.length * 2);
const peak = buf.reduce((m, s) => Math.max(m, Math.abs(s)), 0);
buf.forEach((s, i) => data.writeInt16LE(Math.round((s / peak) * 0.7 * 32767), i * 2));
const h = Buffer.alloc(44);
h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8); h.write('fmt ', 12);
h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(RATE, 24);
h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36);
h.writeUInt32LE(data.length, 40);
writeFileSync(join(dirname(fileURLToPath(import.meta.url)), '../media/bell.wav'), Buffer.concat([h, data]));
console.log('bell.wav', buf.length / RATE, 's');
