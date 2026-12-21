import { useCallback, useEffect, useId, useState, type FormEvent, type ReactNode } from 'react';
import { Link, Navigate, Route, Routes, useNavigate, useParams } from 'react-router';
import { BackendPage, ticketProps, useApi, type ApiCall, type ApiRoute } from '../../../site/backend-page/BackendPage';
import { Tabs } from '../../../site/backend-page/Tabs';
import { Field, PressButton, RequestTicket, TextArea, TextInput, type HttpMethod } from '../../../site/kit';
import { Sprite } from '../../../site/art/Sprite';
import { arrowRight } from '../../../site/art/ui';
import { artToDataUrl } from '../../../site/art/dataUrl';
import { useSound } from '../../../site/sound';
import { corkTile, frameTile, pins } from './src/ui/art';
import './src/ui/board.css';

const SLUG = 'anonymous-message-board';
const BASE = `/${SLUG}`;

interface Reply {
	_id: string;
	text: string;
	created_on: string;
}
interface Thread {
	_id: string;
	text: string;
	created_on: string;
	bumped_on?: string;
	replycount?: number;
	replies: Reply[];
}

const threadsPath = (board: string) => `/api/threads/${encodeURIComponent(board)}`;
const repliesPath = (board: string) => `/api/replies/${encodeURIComponent(board)}`;
const boardUrl = (board: string) => `${BASE}/b/${encodeURIComponent(board)}`;
const threadUrl = (board: string, id: string) => `${boardUrl(board)}/${encodeURIComponent(id)}`;

const when = (iso: string) => {
	const d = new Date(iso);
	return Number.isNaN(d.getTime()) ? iso : d.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
};

const ROUTES: ApiRoute[] = [
	{ method: 'GET', path: '/api/threads/:board', does: 'The 10 newest threads on the board, each with its 3 newest replies and replycount. Passwords and report flags are left out.', example: '/api/threads/general' },
	{ method: 'POST', path: '/api/threads/:board', does: 'Pins a thread. Form fields: text, delete_password.', example: 'text=Lost umbrella on platform 2&delete_password=…' },
	{ method: 'PUT', path: '/api/threads/:board', does: 'Reports a thread (report_id). Answers “success”.', example: 'report_id=…' },
	{ method: 'DELETE', path: '/api/threads/:board', does: 'With the right delete_password, the thread’s text becomes [deleted] and the answer is “success”; otherwise “Invalid Password”.', example: 'thread_id=…&delete_password=…' },
	{ method: 'GET', path: '/api/replies/:board', does: 'One whole thread with all its replies.', example: '/api/replies/general?thread_id=…' },
	{ method: 'POST', path: '/api/replies/:board', does: 'Adds a reply and bumps the thread. Form fields: text, delete_password, thread_id.', example: 'thread_id=…&text=Found it&delete_password=…' },
	{ method: 'PUT', path: '/api/replies/:board', does: 'Reports a reply (thread_id, reply_id).', example: 'thread_id=…&reply_id=…' },
	{ method: 'DELETE', path: '/api/replies/:board', does: 'With the right delete_password, the reply’s text becomes [deleted]; otherwise “Invalid Password”.', example: 'thread_id=…&reply_id=…&delete_password=…' },
];

const EXAMPLE = { method: 'GET' as const, path: threadsPath('general') };

/* ------------------------------------------------------------------ passwords stay off the screen */

const MASK = '••••••';

/** Any `delete_password` in a request or a response, masked for display (the API itself is untouched). */
function mask<T>(value: T): T {
	if (Array.isArray(value)) return value.map(mask) as T;
	if (value && typeof value === 'object') {
		return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, k === 'delete_password' && v ? MASK : mask(v)])) as T;
	}
	return value;
}

type Res = { ok: boolean; status: number; body: unknown };

/** What the API answered, in its own words: the plain text, the error string, or the thread it sent back. */
function answer(res: Res): string {
	if (typeof res.body === 'string') return res.body;
	if (res.body && typeof res.body === 'object' && 'error' in res.body) return String((res.body as { error: unknown }).error);
	if (res.status === 0) return 'no answer from the in-browser backend';
	return res.ok ? 'the updated thread' : `status ${res.status}`;
}

/* ------------------------------------------------------------------ reported marks (this browser) */

const REPORTED_KEY = 'ps:message-board:reported';
const readReported = () => {
	try {
		return new Set<string>(JSON.parse(localStorage.getItem(REPORTED_KEY) ?? '[]'));
	} catch {
		return new Set<string>();
	}
};

/** The API never sends the reported flag back, so this browser remembers what its visitor reported. */
function useReported() {
	const [ids, setIds] = useState(readReported);
	const add = useCallback((id: string) => {
		setIds(prev => {
			const next = new Set(prev).add(id);
			try {
				localStorage.setItem(REPORTED_KEY, JSON.stringify([...next]));
			} catch {
				/* the mark stays for this visit */
			}
			return next;
		});
	}, []);
	const clear = useCallback(() => {
		try {
			localStorage.removeItem(REPORTED_KEY);
		} catch {
			/* nothing stored */
		}
		setIds(new Set());
	}, []);
	return { ids, add, clear };
}

/* ------------------------------------------------------------------ the page's API */

type Send = (method: HttpMethod, path: string, body: Record<string, string>) => Promise<Res>;

function useBoardApi(reload: () => Promise<void>) {
	const { last, call } = useApi(SLUG);
	const send: Send = useCallback(
		async (method, path, body) => {
			const res = await call(method, path, { body, shown: mask(body) });
			await reload();
			return res;
		},
		[call, reload],
	);
	return { last, send };
}

const flowFrom = (last: ApiCall | undefined) => (last ? { method: last.method, path: last.path, body: last.body, status: last.status } : { ...EXAMPLE, example: true });
const ticketFrom = (last: ApiCall | undefined) => {
	const t = ticketProps(last, EXAMPLE);
	return { ...t, response: mask(t.response) };
};

/* ------------------------------------------------------------------ forms */

const PASSWORD_HINT = 'Needed to delete it later. It is kept in this browser’s database as typed, so don’t reuse a real password.';

/** A password field with a Show toggle; the toggle never submits. */
function PasswordInput({ id, describedBy, invalid, name, autoComplete }: { id: string; describedBy?: string; invalid?: true; name: string; autoComplete: string }) {
	const [shown, setShown] = useState(false);
	return (
		<div className="mb-pass">
			<TextInput id={id} aria-describedby={describedBy} aria-invalid={invalid} type={shown ? 'text' : 'password'} name={name} autoComplete={autoComplete} autoCapitalize="off" spellCheck={false} />
			<button type="button" className="mb-pass__toggle" aria-pressed={shown} aria-controls={id} onClick={() => setShown(s => !s)}>
				{shown ? 'Hide' : 'Show'}
				<span className="ps-visually-hidden"> password</span>
			</button>
		</div>
	);
}

interface FieldSpec {
	name: string;
	label: string;
	kind: 'text' | 'id' | 'new-password' | 'password';
	/** Shown when the field is left empty. */
	required: string;
	hint?: ReactNode;
	defaultValue?: string;
	rows?: number;
}

/** Answer to show after a submit: under a field (`field`) or for the whole form. */
type Outcome = { field?: string; message: string; ok?: boolean } | void;

/**
 * One of the API's forms. Every field is required; an empty one gets its message under it (wired with
 * aria-describedby) and focus. `onSend` gets the form data and may return the API's answer to show.
 */
function SendForm({ id, className = '', fields, hidden, submit, primary = true, onSend, intro }: { id?: string; className?: string; fields: FieldSpec[]; hidden?: Record<string, string>; submit: ReactNode; primary?: boolean; onSend: (data: Record<string, string>) => Promise<Outcome>; intro?: ReactNode }) {
	const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [status, setStatus] = useState<{ message: string; ok?: boolean }>();
	const [busy, setBusy] = useState(false);
	const fid = (name: string) => `${id ?? 'mb'}-${uid}-${name}`;

	const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		if (busy) return;
		const form = e.currentTarget;
		const data: Record<string, string> = {};
		new FormData(form).forEach((v, k) => {
			if (typeof v === 'string') data[k] = k === 'delete_password' ? v : v.trim();
		});
		const missing: Record<string, string> = {};
		for (const f of fields) if (!data[f.name]) missing[f.name] = f.required;
		setErrors(missing);
		const first = fields.find(f => missing[f.name]);
		if (first) {
			setStatus(undefined);
			document.getElementById(fid(first.name))?.focus();
			return;
		}
		setBusy(true);
		const out = await onSend(data);
		setBusy(false);
		if (out?.field) {
			setErrors({ [out.field]: out.message });
			setStatus(undefined);
			document.getElementById(fid(out.field))?.focus();
		} else {
			setStatus(out ? { message: out.message, ok: out.ok } : undefined);
			if (out?.ok !== false) form.reset();
		}
	};

	return (
		<form id={id} className={`ps-be-form ${className}`} noValidate onSubmit={onSubmit}>
			{intro}
			{hidden && Object.entries(hidden).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
			{fields.map(f => (
				<Field key={f.name} id={fid(f.name)} label={f.label} hint={f.kind === 'new-password' ? (f.hint ?? PASSWORD_HINT) : f.hint} error={errors[f.name]}>
					{p =>
						f.kind === 'new-password' || f.kind === 'password' ? (
							<PasswordInput id={p.id} describedBy={p['aria-describedby']} invalid={p['aria-invalid']} name={f.name} autoComplete={f.kind === 'new-password' ? 'new-password' : 'off'} />
						) : f.rows ? (
							<TextArea {...p} name={f.name} rows={f.rows} defaultValue={f.defaultValue} />
						) : (
							<TextInput {...p} name={f.name} mono={f.kind === 'id'} autoComplete="off" spellCheck={f.kind === 'id' ? false : undefined} defaultValue={f.defaultValue} />
						)
					}
				</Field>
			))}
			<div className="ps-be-form__row">
				<PressButton type="submit" variant={primary ? 'primary' : 'secondary'} busy={busy}>
					{submit}
				</PressButton>
				<p className={`mb-form-status ${status?.ok === false ? 'is-bad' : ''}`} role="status">
					{status?.message}
				</p>
			</div>
		</form>
	);
}

const TEXT = (label: string, rows = 4): FieldSpec => ({ name: 'text', label, kind: 'text', rows, required: 'Write something to pin first.' });
const NEW_PASSWORD: FieldSpec = { name: 'delete_password', label: 'Delete password', kind: 'new-password', required: 'Set a password, or you can’t delete it later.' };
const PASSWORD: FieldSpec = { name: 'delete_password', label: 'Delete password', kind: 'password', required: 'Enter the password it was pinned with.' };
const ID = (name: string, label: string, defaultValue?: string): FieldSpec => ({ name, label, kind: 'id', defaultValue, required: 'Paste an id. Copy id on a note gives you one.', hint: defaultValue ? undefined : 'Copy id on a note gives you one.' });

const deleted = (res: Res): Outcome =>
	res.ok
		? { message: `Deleted. The API answered “${answer(res)}”.`, ok: true }
		: answer(res) === 'Invalid Password'
			? { field: 'delete_password', message: '“Invalid Password”: that isn’t the password it was pinned with.' }
			: { message: `The API answered “${answer(res)}”.`, ok: false };

/** The original page's six API forms (ids kept), as tabs in the console. */
function ApiForms({ board, threadId, send, onPinned, onReported }: { board: string; threadId?: string; send: Send; onPinned?: (id: string) => void; onReported: (id: string) => void }) {
	const [tab, setTab] = useState(threadId ? 'reply' : 'new');
	const { play } = useSound();
	const reply = {
		id: 'reply',
		label: 'Reply',
		panel: (
			<SendForm
				id="newReply"
				fields={threadId ? [TEXT('Your reply', 3), NEW_PASSWORD] : [ID('thread_id', 'Thread id'), TEXT('Your reply', 3), NEW_PASSWORD]}
				hidden={threadId ? { thread_id: threadId } : undefined}
				submit="Pin the reply"
				onSend={async data => {
					const res = await send('POST', repliesPath(board), data);
					if (!res.ok) return { message: `The API answered “${answer(res)}”.`, ok: false };
					play('tap');
					return { message: 'Reply pinned.', ok: true };
				}}
			/>
		),
	};
	const tabs = [
		...(threadId
			? [reply]
			: [
					{
						id: 'new',
						label: 'New thread',
						panel: (
							<SendForm
								id="newThread"
								fields={[TEXT('Your note'), NEW_PASSWORD]}
								submit="Pin the note"
								onSend={async data => {
									const res = await send('POST', threadsPath(board), data);
									if (!res.ok) return { message: `The API answered “${answer(res)}”.`, ok: false };
									const id = (res.body as Thread | undefined)?._id;
									if (id) onPinned?.(id);
									play('pin');
									return { message: `Pinned on /b/${board}/.`, ok: true };
								}}
							/>
						),
					},
					reply,
				]),
		{
			id: 'report',
			label: 'Report',
			panel: (
				<div className="mb-forms-pair">
					<SendForm
						id="reportThread"
						intro={<h3 className="mb-forms-pair__title">Report a thread</h3>}
						fields={[ID('report_id', 'Thread id', threadId)]}
						primary={false}
						submit="Report thread"
						onSend={async data => {
							const res = await send('PUT', threadsPath(board), data);
							if (res.ok) onReported(data.report_id);
							return { message: `The API answered “${answer(res)}”.`, ok: res.ok };
						}}
					/>
					<SendForm
						id="reportReply"
						intro={<h3 className="mb-forms-pair__title">Report a reply</h3>}
						fields={[ID('thread_id', 'Thread id', threadId), ID('reply_id', 'Reply id')]}
						primary={false}
						submit="Report reply"
						onSend={async data => {
							const res = await send('PUT', repliesPath(board), data);
							if (res.ok) onReported(data.reply_id);
							return { message: `The API answered “${answer(res)}”.`, ok: res.ok };
						}}
					/>
				</div>
			),
		},
		{
			id: 'delete',
			label: 'Delete',
			panel: (
				<div className="mb-forms-pair">
					<SendForm
						id="deleteThread"
						intro={<h3 className="mb-forms-pair__title">Delete a thread</h3>}
						fields={[ID('thread_id', 'Thread id', threadId), PASSWORD]}
						primary={false}
						submit="Delete thread"
						onSend={async data => deleted(await send('DELETE', threadsPath(board), data))}
					/>
					<SendForm
						id="deleteReply"
						intro={<h3 className="mb-forms-pair__title">Delete a reply</h3>}
						fields={[ID('thread_id', 'Thread id', threadId), ID('reply_id', 'Reply id'), PASSWORD]}
						primary={false}
						submit="Delete reply"
						onSend={async data => deleted(await send('DELETE', repliesPath(board), data))}
					/>
				</div>
			),
		},
	];
	return <Tabs label="Forms" idPrefix="mb" value={tab} onChange={setTab} tabs={tabs} />;
}

/* ------------------------------------------------------------------ notes */

function CopyId({ id, what }: { id: string; what: string }) {
	const [done, setDone] = useState(false);
	return (
		<button
			type="button"
			className="mb-link-button"
			onClick={async () => {
				try {
					await navigator.clipboard.writeText(id);
					setDone(true);
					window.setTimeout(() => setDone(false), 1600);
				} catch {
					/* the id stays selectable */
				}
			}}
		>
			{done ? 'Copied' : 'Copy id'}
			<span className="ps-visually-hidden"> of this {what}</span>
		</button>
	);
}

interface ActionForm {
	className: string;
	hidden: Record<string, string>;
}

/** Report (one press) and Delete (opens a password field), for a thread or a reply. */
function NoteActions({ what, reportForm, deleteForm, onReport, onDelete, reported }: { what: 'note' | 'reply'; reportForm: ActionForm; deleteForm: ActionForm; onReport: () => Promise<string>; onDelete: (password: string) => Promise<Outcome>; reported: boolean }) {
	const [deleting, setDeleting] = useState(false);
	const [status, setStatus] = useState('');
	const toggleId = `mb-del-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
	return (
		<div className="mb-actions">
			<div className="mb-actions__row">
				<form
					className={reportForm.className}
					onSubmit={async e => {
						e.preventDefault();
						setStatus(await onReport());
					}}
				>
					{Object.entries(reportForm.hidden).map(([k, v]) => (
						<input key={k} type="hidden" name={k} value={v} />
					))}
					<button type="submit" className="mb-link-button" disabled={reported}>
						{reported ? 'Reported' : 'Report'}
						<span className="ps-visually-hidden"> this {what}</span>
					</button>
				</form>
				<button
					type="button"
					id={toggleId}
					className="mb-link-button"
					aria-expanded={deleting}
					onClick={() => {
						setDeleting(d => !d);
						setStatus('');
					}}
				>
					{deleting ? 'Cancel delete' : 'Delete…'}
					<span className="ps-visually-hidden"> this {what}</span>
				</button>
			</div>
			{deleting && (
				<SendForm
					className={`mb-delete ${deleteForm.className}`}
					hidden={deleteForm.hidden}
					fields={[{ ...PASSWORD, label: `Password for this ${what}` }]}
					primary={false}
					submit={`Delete ${what}`}
					onSend={async data => {
						const out = await onDelete(data.delete_password);
						if (out && !out.field) {
							setDeleting(false);
							setStatus(out.message);
							document.getElementById(toggleId)?.focus();
						}
						return out;
					}}
				/>
			)}
			<p className="mb-actions__status" role="status">
				{status}
			</p>
		</div>
	);
}

function NoteText({ text, as: Tag, id }: { text: string; as: 'h3' | 'p'; id?: string }) {
	return (
		<Tag id={id} className={`mb-note__text ${text === '[deleted]' ? 'is-deleted' : ''}`}>
			{text}
		</Tag>
	);
}

function ReportedTag({ small }: { small?: boolean }) {
	return (
		<p className={`mb-tag ${small ? 'mb-tag--small' : ''}`}>
			Reported<span className="ps-visually-hidden"> by you</span>
		</p>
	);
}

interface NoteProps {
	thread: Thread;
	board: string;
	index: number;
	full?: boolean;
	fresh?: boolean;
	send: Send;
	reported: Set<string>;
	onReported: (id: string) => void;
}

function Note({ thread, board, index, full, fresh, send, reported, onReported }: NoteProps) {
	const count = thread.replycount ?? thread.replies.length;
	const shown = thread.replies.length;
	const plural = (n: number) => `${n} ${n === 1 ? 'reply' : 'replies'}`;
	return (
		<article className={`mb-note mb-note--${index % 3} ${full ? 'mb-note--full' : ''} thread`} data-fresh={fresh || undefined} aria-labelledby={`t-${thread._id}`}>
			<Sprite art={pins[index % pins.length]} scale={3} className="mb-note__pin" />
			{reported.has(thread._id) && <ReportedTag />}
			<p className="mb-note__meta">
				<time dateTime={thread.created_on}>{when(thread.created_on)}</time>
			</p>
			<NoteText id={`t-${thread._id}`} text={thread.text} as="h3" />
			<p className="mb-note__id">
				<code>{thread._id}</code>
				<CopyId id={thread._id} what="note" />
			</p>
			<NoteActions
				what="note"
				reported={reported.has(thread._id)}
				reportForm={{ className: 'reportThread', hidden: { report_id: thread._id } }}
				deleteForm={{ className: 'deleteThread', hidden: { thread_id: thread._id } }}
				onReport={async () => {
					const res = await send('PUT', threadsPath(board), { report_id: thread._id });
					if (res.ok) onReported(thread._id);
					return `${res.ok ? 'Reported. ' : ''}The API answered “${answer(res)}”.`;
				}}
				onDelete={async password => deleted(await send('DELETE', threadsPath(board), { thread_id: thread._id, delete_password: password }))}
			/>
			<section className="mb-replies replies" aria-label={`Replies (${count})`}>
				<h4 className="mb-replies__title">{count === 0 ? 'No replies yet' : full ? `${plural(count)}, newest first` : `${plural(count)}${count > shown ? `, newest ${shown} shown` : ''}`}</h4>
				{shown > 0 && (
					<ol className="mb-replies__list">
						{thread.replies.map(reply => (
							<li key={reply._id} className="mb-reply reply">
								{reported.has(reply._id) && <ReportedTag small />}
								<p className="mb-note__meta">
									<time dateTime={reply.created_on}>{when(reply.created_on)}</time>
								</p>
								<NoteText text={reply.text} as="p" />
								<p className="mb-note__id">
									<code>{reply._id}</code>
									<CopyId id={reply._id} what="reply" />
								</p>
								<NoteActions
									what="reply"
									reported={reported.has(reply._id)}
									reportForm={{ className: 'reportReply', hidden: { thread_id: thread._id, reply_id: reply._id } }}
									deleteForm={{ className: 'deleteReply', hidden: { thread_id: thread._id, reply_id: reply._id } }}
									onReport={async () => {
										const res = await send('PUT', repliesPath(board), { thread_id: thread._id, reply_id: reply._id });
										if (res.ok) onReported(reply._id);
										return `${res.ok ? 'Reported. ' : ''}The API answered “${answer(res)}”.`;
									}}
									onDelete={async password => deleted(await send('DELETE', repliesPath(board), { thread_id: thread._id, reply_id: reply._id, delete_password: password }))}
								/>
							</li>
						))}
					</ol>
				)}
			</section>
			{!full && (
				<p className="mb-note__open">
					<Link to={threadUrl(board, thread._id)} className="mb-open">
						{count > shown ? `Read all ${count} replies and reply` : 'Open the thread to reply'}
						<Sprite art={arrowRight} scale={2} />
					</Link>
				</p>
			)}
		</article>
	);
}

/** The cork board itself, framed in wood. */
function Cork({ children, label }: { children: ReactNode; label: string }) {
	return (
		<div className="mb-frame" style={{ backgroundImage: artToDataUrl(frameTile) }}>
			<div className="mb-cork" style={{ backgroundImage: artToDataUrl(corkTile) }} id="boardDisplay" role="region" aria-label={label}>
				{children}
			</div>
		</div>
	);
}

const LOCAL_NOTE = 'Notes here live in this browser only: nobody else can read them, and resetting the project’s data or clearing site data removes them.';

function BoardSign({ board }: { board: string }) {
	return (
		<div className="mb-head">
			<h2 className="mb-sign" id="mb-sign">
				<span className="ps-visually-hidden">Board </span>/b/{board}/
			</h2>
			<p className="mb-local">{LOCAL_NOTE}</p>
		</div>
	);
}

/* ------------------------------------------------------------------ views */

function BoardSwitch({ board }: { board: string }) {
	const navigate = useNavigate();
	const [draft, setDraft] = useState(board);
	useEffect(() => setDraft(board), [board]);
	return (
		<form
			className="mb-switch"
			onSubmit={e => {
				e.preventDefault();
				const name = draft.trim();
				if (name) navigate(boardUrl(name));
			}}
		>
			<Field id="mb-board" label="Board" hint="Each board name is its own noticeboard, with its own address.">
				{p => <TextInput {...p} mono autoComplete="off" autoCapitalize="off" spellCheck={false} value={draft} onChange={e => setDraft(e.target.value)} />}
			</Field>
			<PressButton type="submit">Open board</PressButton>
		</form>
	);
}

function BoardView() {
	const { board = 'general' } = useParams();
	const [threads, setThreads] = useState<Thread[] | null>(null);
	const [fresh, setFresh] = useState<string>();
	const reported = useReported();
	const { call } = useApi(SLUG);
	const load = useCallback(async () => {
		const res = await call<Thread[]>('GET', threadsPath(board), { record: false });
		setThreads(Array.isArray(res.body) ? res.body : []);
	}, [call, board]);
	useEffect(() => {
		setThreads(null);
		void load();
	}, [load]);
	const { last, send } = useBoardApi(load);

	return (
		<BackendPage
			slug={SLUG}
			className="mb"
			consoleTitle={
				<>
					Noticeboard <span className="mb-board-name">/b/{board}/</span>
				</>
			}
			data
			onReset={() => {
				reported.clear();
				void load();
			}}
			flow={flowFrom(last)}
			routes={ROUTES}
			work={
				<>
					<BoardSwitch board={board} />
					<ApiForms key={board} board={board} send={send} onPinned={setFresh} onReported={reported.add} />
				</>
			}
			result={<RequestTicket {...ticketFrom(last)} />}
			below={
				<section className="ps-be-section mb-board" aria-labelledby="mb-sign">
					<BoardSign board={board} />
					<Cork label={`Notes on /b/${board}/`}>
						{threads === null ? (
							<p className="mb-slip">Reading the board…</p>
						) : threads.length === 0 ? (
							<p className="mb-slip">Nothing is pinned on /b/{board}/ yet. Write the first note in the form above.</p>
						) : (
							<div className="mb-notes">
								{threads.map((t, i) => (
									<Note key={t._id} thread={t} board={board} index={i} fresh={fresh === t._id} send={send} reported={reported.ids} onReported={reported.add} />
								))}
							</div>
						)}
					</Cork>
					{threads && threads.length >= 10 && <p className="mb-local">The board shows the 10 newest threads.</p>}
				</section>
			}
		/>
	);
}

function ThreadView() {
	const { board = 'general', thread: id = '' } = useParams();
	const [thread, setThread] = useState<Thread | null | undefined>();
	const reported = useReported();
	const { call } = useApi(SLUG);
	const load = useCallback(async () => {
		const res = await call<Thread | null>('GET', `${repliesPath(board)}?thread_id=${encodeURIComponent(id)}`, { record: false });
		setThread(res.ok && res.body && typeof res.body === 'object' ? res.body : null);
	}, [call, board, id]);
	useEffect(() => void load(), [load]);
	const { last, send } = useBoardApi(load);

	const back = (
		<Link to={boardUrl(board)} className="mb-back">
			<Sprite art={arrowRight} scale={2} flip />
			Back to /b/{board}/
		</Link>
	);

	return (
		<BackendPage
			slug={SLUG}
			className="mb"
			consoleTitle={
				<>
					Thread on <span className="mb-board-name">/b/{board}/</span>
				</>
			}
			data
			onReset={() => {
				reported.clear();
				void load();
			}}
			flow={flowFrom(last)}
			routes={ROUTES}
			work={
				<>
					<p className="mb-crumb">{back}</p>
					{thread === null ? (
						<p className="ps-be-note">There is no thread with this id in this browser, so there is nothing to reply to.</p>
					) : (
						<ApiForms key={`${board}/${id}`} board={board} threadId={id} send={send} onReported={reported.add} />
					)}
				</>
			}
			result={<RequestTicket {...ticketFrom(last)} />}
			below={
				<section className="ps-be-section mb-board" aria-labelledby="mb-sign">
					<BoardSign board={board} />
					<Cork label="The thread">
						{thread === undefined ? (
							<p className="mb-slip">Reading the thread…</p>
						) : thread === null ? (
							<p className="mb-slip">
								No thread <code>{id}</code> on /b/{board}/ in this browser. It may have been reset, or the link came from another browser.
							</p>
						) : (
							<Note thread={thread} board={board} index={0} full send={send} reported={reported.ids} onReported={reported.add} />
						)}
					</Cork>
				</section>
			}
		/>
	);
}

/** 25 Anonymous Message Board: the station noticeboard, at /b/:board/ and /b/:board/:thread. */
export default function AnonymousMessageBoard() {
	return (
		<Routes>
			<Route index element={<Navigate to="b/general" replace />} />
			<Route path="b" element={<Navigate to={`${BASE}/b/general`} replace />} />
			<Route path="b/:board" element={<BoardView />} />
			<Route path="b/:board/:thread" element={<ThreadView />} />
			<Route path="*" element={<Navigate to={`${BASE}/b/general`} replace />} />
		</Routes>
	);
}
