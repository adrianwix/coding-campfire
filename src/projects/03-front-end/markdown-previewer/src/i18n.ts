import type { Catalog } from '../../../../site/i18n';

/** 03 Markdown Previewer in English, Spanish and German. The sample document stays in English (sample content). */
const en = {
	tabs: { label: 'Notebook page', edit: 'Edit', preview: 'Preview' },
	saved: {
		at: 'Saved in this browser at {time}',
		restored: 'Restored from your last visit',
		idle: 'Saves in this browser as you type',
	},
	restore: 'Restore sample',
	undo: 'Undo restore',
	source: 'Markdown',
	binding: { label: 'Resize the pages', value: 'Markdown page {percent}% wide' },
	copy: { idle: 'Copy', done: 'Copied', blocked: 'Copy blocked' },
	broken: { alt: 'Image could not load: {alt}', untitled: 'untitled' },
	note: {
		base: 'GitHub-flavoured Markdown, rendered with marked. Raw HTML is cleaned before it is shown.',
		narrow: 'Switch pages with Edit and Preview; your cursor stays where you left it.',
		wide: 'Drag the binding, or focus it and use the arrow keys, to resize the pages.',
	},
} as const;

const es = {
	tabs: { label: 'Página del cuaderno', edit: 'Editar', preview: 'Vista previa' },
	saved: {
		at: 'Guardado en este navegador a las {time}',
		restored: 'Restaurado desde tu última visita',
		idle: 'Se guarda en este navegador mientras escribes',
	},
	restore: 'Restaurar ejemplo',
	undo: 'Deshacer restauración',
	source: 'Markdown',
	binding: { label: 'Cambiar el tamaño de las páginas', value: 'La página de Markdown ocupa el {percent}% del ancho' },
	copy: { idle: 'Copiar', done: 'Copiado', blocked: 'Copia bloqueada' },
	broken: { alt: 'No se pudo cargar la imagen: {alt}', untitled: 'sin título' },
	note: {
		base: 'Markdown de estilo GitHub, renderizado con marked. El HTML sin procesar se limpia antes de mostrarse.',
		narrow: 'Cambia de página con Editar y Vista previa; el cursor se queda donde lo dejaste.',
		wide: 'Arrastra el lomo, o enfócalo y usa las flechas, para cambiar el tamaño de las páginas.',
	},
} as const;

const de = {
	tabs: { label: 'Notizbuchseite', edit: 'Bearbeiten', preview: 'Vorschau' },
	saved: {
		at: 'In diesem Browser um {time} gespeichert',
		restored: 'Von deinem letzten Besuch wiederhergestellt',
		idle: 'Wird beim Tippen in diesem Browser gespeichert',
	},
	restore: 'Beispiel wiederherstellen',
	undo: 'Wiederherstellung rückgängig',
	source: 'Markdown',
	binding: { label: 'Größe der Seiten ändern', value: 'Markdown-Seite {percent}% breit' },
	copy: { idle: 'Kopieren', done: 'Kopiert', blocked: 'Kopieren blockiert' },
	broken: { alt: 'Bild konnte nicht geladen werden: {alt}', untitled: 'ohne Titel' },
	note: {
		base: 'GitHub-Markdown, gerendert mit marked. Rohes HTML wird bereinigt, bevor es angezeigt wird.',
		narrow: 'Wechsle die Seiten mit Bearbeiten und Vorschau; dein Cursor bleibt, wo du ihn gelassen hast.',
		wide: 'Zieh die Bindung oder fokussiere sie und nutze die Pfeiltasten, um die Seitengröße zu ändern.',
	},
} as const;

export const messages = { en, es, de } satisfies Catalog<typeof en>;
