import type { Catalog } from '../../../../site/i18n';

const en = {
	scene: 'A young tiger in a green hoodie and headphones DJs on a station platform at dusk, a train waiting behind.',
	display: { ready: 'Ready', volume: 'Volume {value}', on: 'On', off: 'Off', last: 'Last hit' },
	kit: { label: 'Kit', station: 'Station beats', piano: 'Platform piano' },
	volume: 'Volume',
	power: 'Power',
	pad: '{name}, key {key}',
	drums: { kick: 'Kick', snare: 'Snare', clap: 'Clap', hihat: 'Hi-hat', tom: 'Tom', rim: 'Rim', crash: 'Crash', bell: 'Bell', ride: 'Ride' },
	piano: 'Piano {note}',
	help: 'Tap or click a pad, or press <kbd>Q</kbd> <kbd>W</kbd> <kbd>E</kbd>, <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>, <kbd>Z</kbd> <kbd>X</kbd> <kbd>C</kbd>. On a touch screen, strike several pads at once for a chord. Pads play even with interface sound off.',
} as const;

const es = {
	scene: 'Un tigre joven con sudadera verde y auriculares hace de DJ en el andén de una estación al atardecer, con un tren esperando detrás.',
	display: { ready: 'Listo', volume: 'Volumen {value}', on: 'Encendido', off: 'Apagado', last: 'Último golpe' },
	kit: { label: 'Kit', station: 'Ritmos de estación', piano: 'Piano del andén' },
	volume: 'Volumen',
	power: 'Encendido',
	pad: '{name}, tecla {key}',
	drums: { kick: 'Bombo', snare: 'Caja', clap: 'Palmas', hihat: 'Hi-hat', tom: 'Tom', rim: 'Aro', crash: 'Crash', bell: 'Campana', ride: 'Ride' },
	piano: 'Piano {note}',
	help: 'Toca o haz clic en un pad, o pulsa <kbd>Q</kbd> <kbd>W</kbd> <kbd>E</kbd>, <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>, <kbd>Z</kbd> <kbd>X</kbd> <kbd>C</kbd>. En una pantalla táctil, toca varios pads a la vez para hacer un acorde. Los pads suenan aunque el sonido de la interfaz esté apagado.',
} as const;

const de = {
	scene: 'Ein junger Tiger in grünem Hoodie und mit Kopfhörern legt in der Abenddämmerung auf einem Bahnsteig auf, dahinter wartet ein Zug.',
	display: { ready: 'Bereit', volume: 'Lautstärke {value}', on: 'An', off: 'Aus', last: 'Letzter Schlag' },
	kit: { label: 'Kit', station: 'Bahnhofs-Beats', piano: 'Bahnsteig-Klavier' },
	volume: 'Lautstärke',
	power: 'Power',
	pad: '{name}, Taste {key}',
	drums: { kick: 'Bassdrum', snare: 'Snare', clap: 'Klatschen', hihat: 'Hi-Hat', tom: 'Tom', rim: 'Rimshot', crash: 'Crash', bell: 'Glocke', ride: 'Ride' },
	piano: 'Klavier {note}',
	help: 'Tippe oder klicke auf ein Pad, oder drücke <kbd>Q</kbd> <kbd>W</kbd> <kbd>E</kbd>, <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>, <kbd>Z</kbd> <kbd>X</kbd> <kbd>C</kbd>. Auf einem Touchscreen kannst du mehrere Pads gleichzeitig antippen, um einen Akkord zu spielen. Die Pads klingen auch, wenn der Oberflächen-Sound aus ist.',
} as const;

export const messages = { en, es, de, same: ['kit.label', 'drums.tom', 'drums.crash', 'drums.ride', 'drums.hihat', 'drums.snare', 'piano', 'power'] } satisfies Catalog<typeof en>;
