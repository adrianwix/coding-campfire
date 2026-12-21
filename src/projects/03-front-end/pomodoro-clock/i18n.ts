import type { Catalog } from '../../../site/i18n';

const en = {
	phase: { focus: 'Focus', break: 'Break' },
	art: {
		awake: 'Through a train window, a golden-hour valley. The young tiger on the sill is awake for the break.',
		asleep: 'Through a train window, a golden-hour valley. The young tiger sleeps on the sill beside a steaming mug.',
	},
	shorter: { focus: 'Shorter focus', break: 'Shorter break' },
	longer: { focus: 'Longer focus', break: 'Longer break' },
	min: '{value} min',
	start: 'Start',
	pause: 'Pause',
	resume: 'Resume',
	reset: 'Reset',
	note: { running: 'Lengths lock while the timer runs.', idle: 'Set the lengths, then start.' },
	session: 'Session {number}',
	completed: { one: '{count} focus session completed', other: '{count} focus sessions completed' },
	bell: 'A two-note bell rings at 00:00, even with Sound off.',
	announce: {
		toBreak: 'Focus finished. {minutes} minute break started.',
		toFocus: 'Break over. {minutes} minute focus started.',
		paused: 'Paused.',
		running: { focus: 'Focus running.', break: 'Break running.' },
		reset: 'Reset to 25 minutes focus, 5 minutes break.',
	},
} as const;

const es = {
	phase: { focus: 'Enfoque', break: 'Descanso' },
	art: {
		awake: 'A través de la ventana de un tren, un valle a la hora dorada. El joven tigre en el alféizar está despierto para el descanso.',
		asleep: 'A través de la ventana de un tren, un valle a la hora dorada. El joven tigre duerme en el alféizar junto a una taza humeante.',
	},
	shorter: { focus: 'Enfoque más corto', break: 'Descanso más corto' },
	longer: { focus: 'Enfoque más largo', break: 'Descanso más largo' },
	min: '{value} min',
	start: 'Iniciar',
	pause: 'Pausar',
	resume: 'Reanudar',
	reset: 'Reiniciar',
	note: { running: 'Las duraciones se bloquean mientras corre el temporizador.', idle: 'Ajusta las duraciones y luego inicia.' },
	session: 'Sesión {number}',
	completed: { one: '{count} sesión de enfoque completada', other: '{count} sesiones de enfoque completadas' },
	bell: 'Una campana de dos notas suena a las 00:00, incluso con el sonido apagado.',
	announce: {
		toBreak: 'Enfoque terminado. Comenzó un descanso de {minutes} minutos.',
		toFocus: 'Descanso terminado. Comenzó un enfoque de {minutes} minutos.',
		paused: 'En pausa.',
		running: { focus: 'Enfoque en marcha.', break: 'Descanso en marcha.' },
		reset: 'Reiniciado a 25 minutos de enfoque y 5 de descanso.',
	},
} as const;

const de = {
	phase: { focus: 'Fokus', break: 'Pause' },
	art: {
		awake: 'Durch ein Zugfenster blickt man in ein Tal zur goldenen Stunde. Der junge Tiger auf dem Fensterbrett ist für die Pause wach.',
		asleep: 'Durch ein Zugfenster blickt man in ein Tal zur goldenen Stunde. Der junge Tiger schläft auf dem Fensterbrett neben einer dampfenden Tasse.',
	},
	shorter: { focus: 'Kürzerer Fokus', break: 'Kürzere Pause' },
	longer: { focus: 'Längerer Fokus', break: 'Längere Pause' },
	min: '{value} Min.',
	start: 'Start',
	pause: 'Anhalten',
	resume: 'Weiter',
	reset: 'Zurücksetzen',
	note: { running: 'Die Längen sind gesperrt, solange der Timer läuft.', idle: 'Stell die Längen ein und starte dann.' },
	session: 'Sitzung {number}',
	completed: { one: '{count} Fokus-Sitzung abgeschlossen', other: '{count} Fokus-Sitzungen abgeschlossen' },
	bell: 'Um 00:00 läutet eine Glocke mit zwei Tönen, auch bei ausgeschaltetem Ton.',
	announce: {
		toBreak: 'Fokus beendet. Eine Pause von {minutes} Minuten hat begonnen.',
		toFocus: 'Pause vorbei. Ein Fokus von {minutes} Minuten hat begonnen.',
		paused: 'Pausiert.',
		running: { focus: 'Fokus läuft.', break: 'Pause läuft.' },
		reset: 'Zurückgesetzt auf 25 Minuten Fokus und 5 Minuten Pause.',
	},
} as const;

export const messages = { en, es, de, same: ['min', 'start', 'phase.break'] } satisfies Catalog<typeof en>;
