import type { Catalog } from '../../../site/i18n';

const en = {
	console: 'Lending shelf',
	routes: {
		list: 'Every book with _id, title and commentcount.',
		add: 'Adds a book. Form field: title. Answers with the book and its _id.',
		clear: 'Deletes every book: “complete delete successful”.',
		one: 'One book with its comments.',
		comment: 'Adds a comment (form field: comment) and answers with the book.',
		remove: 'Deletes one book: “delete successful”.',
	},
	form: { title: 'Book title', add: 'Add to shelf' },
	card: {
		none: 'No comments yet.',
		choose: 'Choose a book on the shelf to read its comments.',
		commentLabel: 'Add a comment',
		addComment: 'Add comment',
		deleteBook: 'Delete book',
	},
	shelf: {
		title: 'The shelf',
		confirm: {
			one: 'Delete the {count} book? This can’t be undone.',
			other: 'Delete all {count} books? This can’t be undone.',
		},
		deleteAll: 'Delete all',
		keep: 'Keep them',
		clear: 'Clear the shelf',
		loading: 'Reading the shelf…',
		empty: 'The shelf is empty. Add the first book.',
		comments: { one: 'comment', other: 'comments' },
	},
} as const;

const es = {
	console: 'Estantería de préstamos',
	routes: {
		list: 'Todos los libros con _id, title y commentcount.',
		add: 'Añade un libro. Campo del formulario: title. Responde con el libro y su _id.',
		clear: 'Borra todos los libros: “complete delete successful”.',
		one: 'Un libro con sus comentarios.',
		comment: 'Añade un comentario (campo del formulario: comment) y responde con el libro.',
		remove: 'Borra un libro: “delete successful”.',
	},
	form: { title: 'Título del libro', add: 'Añadir a la estantería' },
	card: {
		none: 'Aún no hay comentarios.',
		choose: 'Elige un libro de la estantería para leer sus comentarios.',
		commentLabel: 'Añade un comentario',
		addComment: 'Añadir comentario',
		deleteBook: 'Borrar libro',
	},
	shelf: {
		title: 'La estantería',
		confirm: {
			one: '¿Borrar el único libro? No se puede deshacer.',
			other: '¿Borrar los {count} libros? No se puede deshacer.',
		},
		deleteAll: 'Borrar todo',
		keep: 'Conservarlos',
		clear: 'Vaciar la estantería',
		loading: 'Leyendo la estantería…',
		empty: 'La estantería está vacía. Añade el primer libro.',
		comments: { one: 'comentario', other: 'comentarios' },
	},
} as const;

const de = {
	console: 'Leihregal',
	routes: {
		list: 'Jedes Buch mit _id, title und commentcount.',
		add: 'Fügt ein Buch hinzu. Formularfeld: title. Antwortet mit dem Buch und seiner _id.',
		clear: 'Löscht alle Bücher: „complete delete successful“.',
		one: 'Ein Buch mit seinen Kommentaren.',
		comment: 'Fügt einen Kommentar hinzu (Formularfeld: comment) und antwortet mit dem Buch.',
		remove: 'Löscht ein Buch: „delete successful“.',
	},
	form: { title: 'Buchtitel', add: 'Ins Regal stellen' },
	card: {
		none: 'Noch keine Kommentare.',
		choose: 'Wähle ein Buch im Regal, um seine Kommentare zu lesen.',
		commentLabel: 'Dein Kommentar',
		addComment: 'Kommentar hinzufügen',
		deleteBook: 'Buch löschen',
	},
	shelf: {
		title: 'Das Regal',
		confirm: {
			one: 'Das einzige Buch löschen? Das lässt sich nicht rückgängig machen.',
			other: 'Alle {count} Bücher löschen? Das lässt sich nicht rückgängig machen.',
		},
		deleteAll: 'Alle löschen',
		keep: 'Behalten',
		clear: 'Regal leeren',
		loading: 'Das Regal wird gelesen…',
		empty: 'Das Regal ist leer. Stelle das erste Buch hinein.',
		comments: { one: 'Kommentar', other: 'Kommentare' },
	},
} as const;

export const messages = { en, es, de } satisfies Catalog<typeof en>;
