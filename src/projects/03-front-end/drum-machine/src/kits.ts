/** The two kits. Pad order is the keyboard's: Q W E / A S D / Z X C. */

const station = import.meta.glob<string>('../media/station/*.wav', { eager: true, query: '?url', import: 'default' });
const piano = import.meta.glob<string>('../media/*.wav', { eager: true, query: '?url', import: 'default' });

export interface Pad {
	/** The key that strikes it, and the id of its <audio> element (freeCodeCamp's test contract). */
	key: string;
	/** Unique id of the .drum-pad element. */
	id: string;
	/** Short name on the pad and in the display. */
	label: string;
	/** Pixel icon key in padIcons. */
	icon: string;
	src: string;
	/** Playback rate: the piano kit plays its A5 sample an octave down for A4. */
	rate?: number;
}

export interface Kit {
	id: string;
	name: string;
	pads: Pad[];
}

const keys = ['Q', 'W', 'E', 'A', 'S', 'D', 'Z', 'X', 'C'] as const;

const drums: [string, string][] = [
	['kick', 'Kick'],
	['snare', 'Snare'],
	['clap', 'Clap'],
	['hihat', 'Hi-hat'],
	['tom', 'Tom'],
	['rim', 'Rim'],
	['crash', 'Crash'],
	['bell', 'Bell'],
	['ride', 'Ride'],
];

const notes: [string, string, number?][] = [
	['piano-f-a5.wav', 'A4', 0.5],
	['piano-f-a5.wav', 'A5'],
	['piano-f-a6.wav', 'A6'],
	['piano-f-c4.wav', 'C4'],
	['piano-f-c5.wav', 'C5'],
	['piano-f-c6.wav', 'C6'],
	['piano-f-d4.wav', 'D4'],
	['piano-f-d5.wav', 'D5'],
	['piano-f-d6.wav', 'D6'],
];

export const kits: Kit[] = [
	{
		id: 'station',
		name: 'Station beats',
		pads: drums.map(([file, label], i) => ({
			key: keys[i],
			id: file,
			label,
			icon: file,
			src: station[`../media/station/${file}.wav`],
		})),
	},
	{
		id: 'piano',
		name: 'Platform piano',
		pads: notes.map(([file, label, rate], i) => ({
			key: keys[i],
			id: `piano-${label.toLowerCase()}`,
			label: `Piano ${label}`,
			icon: 'note',
			src: piano[`../media/${file}`],
			rate,
		})),
	},
];
