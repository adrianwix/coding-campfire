import { useCallback, useEffect, useState } from 'react';
import { BackendPage, ticketProps, useApi } from '../../../site/backend-page/BackendPage';
import { Field, PressButton, RequestTicket, TextInput } from '../../../site/kit';
import { Sprite } from '../../../site/art/Sprite';
import { tigerSleep } from '../../../site/art/tiger';
import { useSound } from '../../../site/sound';
import './src/ui/library.css';

const SLUG = 'personal-library';
const EXAMPLE = { method: 'POST' as const, path: '/api/books', body: { title: 'The Railway Children' } };

interface Book {
	_id: string;
	title: string;
	commentcount: number;
}
interface BookDetail extends Book {
	comments: string[];
}

/** Spine colours and heights cycle by position, so the shelf looks lived-in but stays the same on reload. */
const SPINES = ['forest', 'red', 'blue', 'violet', 'orange', 'butter'] as const;
const HEIGHTS = [168, 184, 156, 176, 190, 162, 180];

/** 23 Personal Library: the station's lending shelf. */
export default function PersonalLibrary() {
	const { last, call } = useApi(SLUG);
	const { play } = useSound();
	const [books, setBooks] = useState<Book[] | null>(null);
	const [selected, setSelected] = useState<string | null>(null);
	const [detail, setDetail] = useState<BookDetail | null>(null);
	const [notice, setNotice] = useState('');
	const [title, setTitle] = useState('');
	const [comment, setComment] = useState('');
	const [clearing, setClearing] = useState(false);
	const [newest, setNewest] = useState<string>();

	const load = useCallback(async () => {
		const res = await call<Book[]>('GET', '/api/books', { record: false });
		setBooks(Array.isArray(res.body) ? res.body : []);
	}, [call]);
	useEffect(() => void load(), [load]);

	const open = async (id: string) => {
		setSelected(id);
		const res = await call<BookDetail | null>('GET', `/api/books/${id}`);
		if (res.ok && res.body) {
			setDetail(res.body);
			setNotice('');
		} else {
			setDetail(null);
			setNotice('no book exists');
		}
	};

	const count = books?.length ?? 0;

	return (
		<BackendPage
			slug={SLUG}
			consoleTitle="Lending shelf"
			data
			onReset={() => {
				setBooks([]);
				setDetail(null);
				setSelected(null);
			}}
			flow={last ? { method: last.method, path: last.path, body: last.body, status: last.status } : { ...EXAMPLE, example: true }}
			routes={[
				{ method: 'GET', path: '/api/books', does: 'Every book with _id, title and commentcount.', example: '/api/books' },
				{ method: 'POST', path: '/api/books', does: 'Adds a book. Form field: title. Answers with the book and its _id.', example: 'title=The Railway Children' },
				{ method: 'DELETE', path: '/api/books', does: 'Deletes every book: “complete delete successful”.', example: '/api/books' },
				{ method: 'GET', path: '/api/books/:id', does: 'One book with its comments.', example: '/api/books/…' },
				{ method: 'POST', path: '/api/books/:id', does: 'Adds a comment (form field: comment) and answers with the book.', example: 'comment=A good read' },
				{ method: 'DELETE', path: '/api/books/:id', does: 'Deletes one book: “delete successful”.', example: '/api/books/…' },
			]}
			work={
				<>
					<form
						id="newBookForm"
						className="ps-be-form"
						onSubmit={async e => {
							e.preventDefault();
							const res = await call<Book>('POST', '/api/books', { body: { title: title.trim() } });
							if (res.ok && res.body?._id) {
								setTitle('');
								setNewest(res.body._id);
								play('tap');
							}
							await load();
						}}
					>
						<Field id="bookTitleToAdd" label="Book title">
							{p => <TextInput {...p} name="title" autoComplete="off" placeholder="The Railway Children" value={title} onChange={e => setTitle(e.target.value)} />}
						</Field>
						<div className="ps-be-form__row">
							<PressButton id="newBook" type="submit" variant="primary" busy={last?.pending}>
								Add to shelf
							</PressButton>
						</div>
					</form>
					<div className="lb-card" id="bookDetail" aria-live="polite">
						{detail ? (
							<>
								<h3 className="lb-card__title" id="detailTitle">
									{detail.title}
								</h3>
								<p className="lb-card__id">
									<code>{detail._id}</code>
								</p>
								{detail.comments.length === 0 ? (
									<p className="lb-card__none">No comments yet.</p>
								) : (
									<ol className="lb-card__comments" id="detailComments">
										{detail.comments.map((c, i) => (
											<li key={i}>{c}</li>
										))}
									</ol>
								)}
								<form
									id="commentTest"
									className="ps-be-form"
									onSubmit={async e => {
										e.preventDefault();
										const res = await call<BookDetail>('POST', `/api/books/${detail._id}`, { body: { comment: comment.trim() } });
										if (res.ok && res.body && typeof res.body === 'object') {
											setDetail(res.body);
											setComment('');
										}
										await load();
									}}
								>
									<input type="hidden" id="idinputtest" name="id" value={detail._id} />
									<Field id="commentToAdd" label="Add a comment">
										{p => <TextInput {...p} name="comment" autoComplete="off" value={comment} onChange={e => setComment(e.target.value)} />}
									</Field>
									<div className="ps-be-form__row">
										<PressButton type="submit" className="addComment">
											Add comment
										</PressButton>
										<PressButton
											variant="quiet"
											className="deleteBook"
											onClick={async () => {
												const res = await call<string>('DELETE', `/api/books/${detail._id}`);
												setDetail(null);
												setSelected(null);
												setNotice(String(res.body));
												play('stamp');
												await load();
											}}
										>
											Delete book
										</PressButton>
									</div>
								</form>
							</>
						) : (
							<p className="lb-card__none" id="detailTitle">
								{notice || 'Choose a book on the shelf to read its comments.'}
							</p>
						)}
					</div>
				</>
			}
			result={<RequestTicket {...ticketProps(last, EXAMPLE)} />}
			below={
				<section className="ps-be-section" aria-labelledby="lb-shelf-title">
					<div className="ps-be-section__head">
						<h2 className="ps-be-section__title" id="lb-shelf-title">
							The shelf
						</h2>
						<div className="lb-clear">
							{clearing ? (
								<>
									<p className="lb-clear__ask">
										Delete all {count} {count === 1 ? 'book' : 'books'}? This can’t be undone.
									</p>
									<PressButton
										id="deleteAllBooks"
										variant="primary"
										onClick={async () => {
											await call('DELETE', '/api/books');
											setClearing(false);
											setDetail(null);
											setSelected(null);
											play('stamp');
											await load();
										}}
									>
										Delete all
									</PressButton>
									<PressButton variant="quiet" onClick={() => setClearing(false)}>
										Keep them
									</PressButton>
								</>
							) : (
								<PressButton disabled={count === 0} onClick={() => setClearing(true)}>
									Clear the shelf
								</PressButton>
							)}
						</div>
					</div>
					<div className="lb-shelf" id="display">
						<Sprite art={tigerSleep} scale={3} className="lb-shelf__tiger" />
						{books === null ? (
							<p className="lb-shelf__empty">Reading the shelf…</p>
						) : books.length === 0 ? (
							<p className="lb-shelf__empty">The shelf is empty. Add the first book.</p>
						) : (
							<ul className="lb-books">
								{books.map((book, i) => (
									<li key={book._id} className="bookItem">
										<button
											type="button"
											className={`lb-spine lb-spine--${SPINES[i % SPINES.length]}`}
											style={{ height: HEIGHTS[i % HEIGHTS.length] }}
											aria-pressed={selected === book._id}
											data-new={newest === book._id || undefined}
											onClick={() => void open(book._id)}
										>
											<span className="lb-spine__title">{book.title}</span>
											<span className="lb-spine__count">
												{book.commentcount}
												<span className="ps-visually-hidden"> {book.commentcount === 1 ? 'comment' : 'comments'}</span>
											</span>
										</button>
									</li>
								))}
							</ul>
						)}
					</div>
				</section>
			}
		/>
	);
}
