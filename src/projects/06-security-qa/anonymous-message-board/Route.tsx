import { useCallback, useEffect, useId, useState, type FormEvent, type ReactNode } from 'react';
import { Route, Routes, useParams } from 'react-router';
import { Link, Navigate, useNavigate, useT, type Translator } from '../../../site/i18n';
import { BackendPage, ticketProps, useApi, type ApiCall, type ApiRoute } from '../../../site/backend-page/BackendPage';
import { Tabs } from '../../../site/backend-page/Tabs';
import { Field, PressButton, RequestTicket, TextArea, TextInput, type HttpMethod } from '../../../site/kit';
import { Sprite } from '../../../site/art/Sprite';
import { arrowRight } from '../../../site/art/ui';
import { artToDataUrl } from '../../../site/art/dataUrl';
import { useSound } from '../../../site/sound';
import { corkTile, frameTile, pins } from './src/ui/art';
import { messages } from './i18n';
import './src/ui/board.css';

type T = Translator<(typeof messages)['en']>['t'];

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

/** A thread's or reply's time, in the page's language. */
function useWhen() {
	const { format } = useT(messages);
	return (iso: string) => {
		const d = new Date(iso);
		return Number.isNaN(d.getTime()) ? iso : format.date(d, { dateStyle: 'medium', timeStyle: 'short' });
	};
}

/** The API card's rows (what each does is translated; paths and examples are the API's own). */
function useRoutes(): ApiRoute[] {
	const { t } = useT(messages);
	return [
		{ method: 'GET', path: '/api/threads/:board', does: t('routes.listThreads'), example: '/api/threads/general' },
		{ method: 'POST', path: '/api/threads/:board', does: t('routes.newThread'), example: 'text=Lost umbrella on platform 2&delete_password=…' },
		{ method: 'PUT', path: '/api/threads/:board', does: t('routes.reportThread'), example: 'report_id=…' },
		{ method: 'DELETE', path: '/api/threads/:board', does: t('routes.deleteThread'), example: 'thread_id=…&delete_password=…' },
		{ method: 'GET', path: '/api/replies/:board', does: t('routes.oneThread'), example: '/api/replies/general?thread_id=…' },
		{ method: 'POST', path: '/api/replies/:board', does: t('routes.newReply'), example: 'thread_id=…&text=Found it&delete_password=…' },
		{ method: 'PUT', path: '/api/replies/:board', does: t('routes.reportReply'), example: 'thread_id=…&reply_id=…' },
		{ method: 'DELETE', path: '/api/replies/:board', does: t('routes.deleteReply'), example: 'thread_id=…&reply_id=…&delete_password=…' },
	];
}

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
function answer(res: Res, t: T): string {
	if (typeof res.body === 'string') return res.body;
	if (res.body && typeof res.body === 'object' && 'error' in res.body) return String((res.body as { error: unknown }).error);
	if (res.status === 0) return t('answer.none');
	return res.ok ? t('answer.thread') : t('answer.status', { status: String(res.status) });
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

/** A password field with a Show toggle; the toggle never submits. */
function PasswordInput({ id, describedBy, invalid, name, autoComplete }: { id: string; describedBy?: string; invalid?: true; name: string; autoComplete: string }) {
	const [shown, setShown] = useState(false);
	const { t } = useT(messages);
	return (
		<div className="mb-pass">
			<TextInput id={id} aria-describedby={describedBy} aria-invalid={invalid} type={shown ? 'text' : 'password'} name={name} autoComplete={autoComplete} autoCapitalize="off" spellCheck={false} />
			<button type="button" className="mb-pass__toggle" aria-pressed={shown} aria-controls={id} onClick={() => setShown(s => !s)}>
				{shown ? t('password.hide') : t('password.show')}
				<span className="ps-visually-hidden"> {t('password.hidden')}</span>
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
	const { t } = useT(messages);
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
				<Field key={f.name} id={fid(f.name)} label={f.label} hint={f.kind === 'new-password' ? (f.hint ?? t('password.hint')) : f.hint} error={errors[f.name]}>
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

/** The forms' fields, with their labels and "left empty" messages in the page's language. */
function specs(t: T) {
	return {
		TEXT: (label: string, rows = 4): FieldSpec => ({ name: 'text', label, kind: 'text', rows, required: t('required.text') }),
		NEW_PASSWORD: { name: 'delete_password', label: t('password.deleteLabel'), kind: 'new-password', required: t('required.newPassword') } as FieldSpec,
		PASSWORD: { name: 'delete_password', label: t('password.deleteLabel'), kind: 'password', required: t('required.password') } as FieldSpec,
		ID: (name: string, label: string, defaultValue?: string): FieldSpec => ({ name, label, kind: 'id', defaultValue, required: t('required.id'), hint: defaultValue ? undefined : t('idHint') }),
	};
}

const deleted = (res: Res, t: T): Outcome =>
	res.ok
		? { message: t('deletedAnswered', { answer: answer(res, t) }), ok: true }
		: answer(res, t) === 'Invalid Password'
			? { field: 'delete_password', message: t('invalidPassword') }
			: { message: t('answered', { answer: answer(res, t) }), ok: false };

/** The original page's six API forms (ids kept), as tabs in the console. */
function ApiForms({ board, threadId, send, onPinned, onReported }: { board: string; threadId?: string; send: Send; onPinned?: (id: string) => void; onReported: (id: string) => void }) {
	const [tab, setTab] = useState(threadId ? 'reply' : 'new');
	const { play } = useSound();
	const { t } = useT(messages);
	const { TEXT, NEW_PASSWORD, PASSWORD, ID } = specs(t);
	const reply = {
		id: 'reply',
		label: t('tabs.reply'),
		panel: (
			<SendForm
				id="newReply"
				fields={threadId ? [TEXT(t('field.yourReply'), 3), NEW_PASSWORD] : [ID('thread_id', t('field.threadId')), TEXT(t('field.yourReply'), 3), NEW_PASSWORD]}
				hidden={threadId ? { thread_id: threadId } : undefined}
				submit={t('form.pinReply')}
				onSend={async data => {
					const res = await send('POST', repliesPath(board), data);
					if (!res.ok) return { message: t('answered', { answer: answer(res, t) }), ok: false };
					play('tap');
					return { message: t('form.replyPinned'), ok: true };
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
						label: t('tabs.newThread'),
						panel: (
							<SendForm
								id="newThread"
								fields={[TEXT(t('field.yourNote')), NEW_PASSWORD]}
								submit={t('form.pinNote')}
								onSend={async data => {
									const res = await send('POST', threadsPath(board), data);
									if (!res.ok) return { message: t('answered', { answer: answer(res, t) }), ok: false };
									const id = (res.body as Thread | undefined)?._id;
									if (id) onPinned?.(id);
									play('pin');
									return { message: t('form.notePinned', { board }), ok: true };
								}}
							/>
						),
					},
					reply,
				]),
		{
			id: 'report',
			label: t('tabs.report'),
			panel: (
				<div className="mb-forms-pair">
					<SendForm
						id="reportThread"
						intro={<h3 className="mb-forms-pair__title">{t('form.reportThreadTitle')}</h3>}
						fields={[ID('report_id', t('field.threadId'), threadId)]}
						primary={false}
						submit={t('form.reportThread')}
						onSend={async data => {
							const res = await send('PUT', threadsPath(board), data);
							if (res.ok) onReported(data.report_id);
							return { message: t('answered', { answer: answer(res, t) }), ok: res.ok };
						}}
					/>
					<SendForm
						id="reportReply"
						intro={<h3 className="mb-forms-pair__title">{t('form.reportReplyTitle')}</h3>}
						fields={[ID('thread_id', t('field.threadId'), threadId), ID('reply_id', t('field.replyId'))]}
						primary={false}
						submit={t('form.reportReply')}
						onSend={async data => {
							const res = await send('PUT', repliesPath(board), data);
							if (res.ok) onReported(data.reply_id);
							return { message: t('answered', { answer: answer(res, t) }), ok: res.ok };
						}}
					/>
				</div>
			),
		},
		{
			id: 'delete',
			label: t('tabs.delete'),
			panel: (
				<div className="mb-forms-pair">
					<SendForm
						id="deleteThread"
						intro={<h3 className="mb-forms-pair__title">{t('form.deleteThreadTitle')}</h3>}
						fields={[ID('thread_id', t('field.threadId'), threadId), PASSWORD]}
						primary={false}
						submit={t('form.deleteThread')}
						onSend={async data => deleted(await send('DELETE', threadsPath(board), data), t)}
					/>
					<SendForm
						id="deleteReply"
						intro={<h3 className="mb-forms-pair__title">{t('form.deleteReplyTitle')}</h3>}
						fields={[ID('thread_id', t('field.threadId'), threadId), ID('reply_id', t('field.replyId')), PASSWORD]}
						primary={false}
						submit={t('form.deleteReply')}
						onSend={async data => deleted(await send('DELETE', repliesPath(board), data), t)}
					/>
				</div>
			),
		},
	];
	return <Tabs label={t('tabs.label')} idPrefix="mb" value={tab} onChange={setTab} tabs={tabs} />;
}

/* ------------------------------------------------------------------ notes */

function CopyId({ id, what }: { id: string; what: 'note' | 'reply' }) {
	const [done, setDone] = useState(false);
	const { t } = useT(messages);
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
			{done ? t(`${what}.copied` as const) : t(`${what}.copy` as const)}
			<span className="ps-visually-hidden"> {t(`${what}.copyOf` as const)}</span>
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
	const { t } = useT(messages);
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
						{reported ? t(`${what}.reported` as const) : t(`${what}.report` as const)}
						<span className="ps-visually-hidden"> {t(`${what}.reportOf` as const)}</span>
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
					{deleting ? t(`${what}.cancelDelete` as const) : t(`${what}.delete` as const)}
					<span className="ps-visually-hidden"> {t(`${what}.reportOf` as const)}</span>
				</button>
			</div>
			{deleting && (
				<SendForm
					className={`mb-delete ${deleteForm.className}`}
					hidden={deleteForm.hidden}
					fields={[{ ...specs(t).PASSWORD, label: t(`${what}.passwordFor` as const) }]}
					primary={false}
					submit={t(`${what}.deleteSubmit` as const)}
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
	const { t } = useT(messages);
	return (
		<p className={`mb-tag ${small ? 'mb-tag--small' : ''}`}>
			{t('reportedTag.text')}
			<span className="ps-visually-hidden"> {t('reportedTag.byYou')}</span>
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
	const { t } = useT(messages);
	const when = useWhen();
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
					return res.ok ? t('reportedAnswered', { answer: answer(res, t) }) : t('answered', { answer: answer(res, t) });
				}}
				onDelete={async password => deleted(await send('DELETE', threadsPath(board), { thread_id: thread._id, delete_password: password }), t)}
			/>
			<section className="mb-replies replies" aria-label={t('replies.label', { count })}>
				<h4 className="mb-replies__title">{count === 0 ? t('replies.none') : full ? t('replies.full', { count }) : count > shown ? t('replies.someShown', { count, shown }) : t('replies.shown', { count })}</h4>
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
										return res.ok ? t('reportedAnswered', { answer: answer(res, t) }) : t('answered', { answer: answer(res, t) });
									}}
									onDelete={async password => deleted(await send('DELETE', repliesPath(board), { thread_id: thread._id, reply_id: reply._id, delete_password: password }), t)}
								/>
							</li>
						))}
					</ol>
				)}
			</section>
			{!full && (
				<p className="mb-note__open">
					<Link to={threadUrl(board, thread._id)} className="mb-open">
						{count > shown ? t('open.all', { count }) : t('open.thread')}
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

function BoardSign({ board }: { board: string }) {
	const { t } = useT(messages);
	return (
		<div className="mb-head">
			<h2 className="mb-sign" id="mb-sign">
				<span className="ps-visually-hidden">{t('sign')} </span>/b/{board}/
			</h2>
			<p className="mb-local">{t('local')}</p>
		</div>
	);
}

/* ------------------------------------------------------------------ views */

function BoardSwitch({ board }: { board: string }) {
	const navigate = useNavigate();
	const { t } = useT(messages);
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
			<Field id="mb-board" label={t('switch.label')} hint={t('switch.hint')}>
				{p => <TextInput {...p} mono autoComplete="off" autoCapitalize="off" spellCheck={false} value={draft} onChange={e => setDraft(e.target.value)} />}
			</Field>
			<PressButton type="submit">{t('switch.open')}</PressButton>
		</form>
	);
}

function BoardView() {
	const { board = 'general' } = useParams();
	const [threads, setThreads] = useState<Thread[] | null>(null);
	const [fresh, setFresh] = useState<string>();
	const reported = useReported();
	const { call } = useApi(SLUG);
	const { t } = useT(messages);
	const routes = useRoutes();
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
					{t('console.board')} <span className="mb-board-name">/b/{board}/</span>
				</>
			}
			data
			onReset={() => {
				reported.clear();
				void load();
			}}
			flow={flowFrom(last)}
			routes={routes}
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
					<Cork label={t('board.notes', { board })}>
						{threads === null ? (
							<p className="mb-slip">{t('board.reading')}</p>
						) : threads.length === 0 ? (
							<p className="mb-slip">{t('board.empty', { board })}</p>
						) : (
							<div className="mb-notes">
								{threads.map((t, i) => (
									<Note key={t._id} thread={t} board={board} index={i} fresh={fresh === t._id} send={send} reported={reported.ids} onReported={reported.add} />
								))}
							</div>
						)}
					</Cork>
					{threads && threads.length >= 10 && <p className="mb-local">{t('board.limit')}</p>}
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
	const { t, rich } = useT(messages);
	const routes = useRoutes();
	const load = useCallback(async () => {
		const res = await call<Thread | null>('GET', `${repliesPath(board)}?thread_id=${encodeURIComponent(id)}`, { record: false });
		setThread(res.ok && res.body && typeof res.body === 'object' ? res.body : null);
	}, [call, board, id]);
	useEffect(() => void load(), [load]);
	const { last, send } = useBoardApi(load);

	const back = (
		<Link to={boardUrl(board)} className="mb-back">
			<Sprite art={arrowRight} scale={2} flip />
			{t('thread.back', { board })}
		</Link>
	);

	return (
		<BackendPage
			slug={SLUG}
			className="mb"
			consoleTitle={
				<>
					{t('console.thread')} <span className="mb-board-name">/b/{board}/</span>
				</>
			}
			data
			onReset={() => {
				reported.clear();
				void load();
			}}
			flow={flowFrom(last)}
			routes={routes}
			work={
				<>
					<p className="mb-crumb">{back}</p>
					{thread === null ? (
						<p className="ps-be-note">{t('thread.missingForm')}</p>
					) : (
						<ApiForms key={`${board}/${id}`} board={board} threadId={id} send={send} onReported={reported.add} />
					)}
				</>
			}
			result={<RequestTicket {...ticketFrom(last)} />}
			below={
				<section className="ps-be-section mb-board" aria-labelledby="mb-sign">
					<BoardSign board={board} />
					<Cork label={t('thread.label')}>
						{thread === undefined ? (
							<p className="mb-slip">{t('thread.reading')}</p>
						) : thread === null ? (
							<p className="mb-slip">{rich('thread.missing', { id, board, code: c => <code>{c}</code> })}</p>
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
