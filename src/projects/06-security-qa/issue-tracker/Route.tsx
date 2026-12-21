import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Navigate, Route, Routes, useNavigate, useParams } from 'react-router';
import { BackendPage, ticketProps, useApi } from '../../../site/backend-page/BackendPage';
import { Tabs } from '../../../site/backend-page/Tabs';
import { Field, PressButton, RequestTicket, Select, TextArea, TextInput } from '../../../site/kit';
import { useSound } from '../../../site/sound';
import './src/ui/issues.css';

const SLUG = 'issue-tracker';

interface Issue {
	_id: string;
	issue_title: string;
	issue_text: string;
	created_by: string;
	assigned_to?: string;
	status_text?: string;
	open: boolean;
	created_on: string;
	updated_on: string;
}

type Fields = Partial<Record<'_id' | 'issue_title' | 'issue_text' | 'created_by' | 'assigned_to' | 'status_text', string>>;

const pathFor = (project: string) => `/api/issues/${encodeURIComponent(project)}`;
const when = (iso: string) => {
	const d = new Date(iso);
	return Number.isNaN(d.getTime()) ? iso : d.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
};
const read = (e: FormEvent<HTMLFormElement>) => {
	e.preventDefault();
	const out: Record<string, string> = {};
	new FormData(e.currentTarget).forEach((v, k) => {
		if (typeof v === 'string' && v.trim() !== '') out[k] = v.trim();
	});
	return out;
};

function CopyId({ id }: { id: string }) {
	const [done, setDone] = useState(false);
	return (
		<button
			type="button"
			className="it-card__copy"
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
		</button>
	);
}

function Card({ issue, fresh, onClose, onEdit, onDelete }: { issue: Issue; fresh: boolean; onClose: () => void; onEdit: () => void; onDelete: () => void }) {
	return (
		<li className={`it-card issue ${issue.open ? 'open' : 'closed'}`} data-fresh={fresh || undefined}>
			<span className="it-card__pin" aria-hidden="true" />
			<h3 className="it-card__title">{issue.issue_title}</h3>
			<p className="it-card__text">{issue.issue_text}</p>
			{issue.status_text && <p className="it-card__status">Status: {issue.status_text}</p>}
			<dl className="it-card__meta">
				<div>
					<dt>Created by</dt>
					<dd>{issue.created_by}</dd>
				</div>
				<div>
					<dt>Assigned to</dt>
					<dd>{issue.assigned_to || '–'}</dd>
				</div>
				<div>
					<dt>Created</dt>
					<dd>{when(issue.created_on)}</dd>
				</div>
				<div>
					<dt>Updated</dt>
					<dd>{when(issue.updated_on)}</dd>
				</div>
			</dl>
			<p className="it-card__id">
				<code>{issue._id}</code>
				<CopyId id={issue._id} />
			</p>
			<div className="it-card__actions">
				{issue.open && (
					<PressButton className="closeIssue" onClick={onClose}>
						Close<span className="ps-visually-hidden"> {issue.issue_title}</span>
					</PressButton>
				)}
				<PressButton variant="quiet" onClick={onEdit}>
					Edit<span className="ps-visually-hidden"> {issue.issue_title}</span>
				</PressButton>
				<PressButton variant="quiet" className="deleteIssue" onClick={onDelete}>
					Delete<span className="ps-visually-hidden"> {issue.issue_title}</span>
				</PressButton>
			</div>
		</li>
	);
}

function Board() {
	const { project = 'apitest' } = useParams();
	const navigate = useNavigate();
	const { last, call } = useApi(SLUG);
	const { play } = useSound();
	const [issues, setIssues] = useState<Issue[] | null>(null);
	const [form, setForm] = useState('new');
	const [column, setColumn] = useState('open');
	const [projectDraft, setProjectDraft] = useState(project);
	const [filter, setFilter] = useState<{ open: string; created_by: string; assigned_to: string }>({ open: '', created_by: '', assigned_to: '' });
	const [update, setUpdate] = useState<Fields>({});
	const [deleteId, setDeleteId] = useState('');
	const [fresh, setFresh] = useState<string>();

	useEffect(() => setProjectDraft(project), [project]);

	const query = new URLSearchParams(Object.entries(filter).filter(([, v]) => v !== '')).toString();
	const load = useCallback(async () => {
		const res = await call<Issue[]>('GET', `${pathFor(project)}${query ? `?${query}` : ''}`, { record: false });
		setIssues(Array.isArray(res.body) ? res.body : []);
	}, [call, project, query]);
	useEffect(() => void load(), [load]);

	const send = async (method: 'POST' | 'PUT' | 'DELETE', data: Record<string, string>) => {
		const res = await call<Issue | unknown>(method, pathFor(project), { body: data });
		await load();
		return res;
	};

	const example = { method: 'POST' as const, path: pathFor(project), body: { issue_title: 'Fix the clock', issue_text: 'Platform 2 is five minutes slow', created_by: 'Ada' } };
	const open = issues?.filter(i => i.open) ?? [];
	const closed = issues?.filter(i => !i.open) ?? [];

	const actions = (issue: Issue) => ({
		onClose: async () => {
			await send('PUT', { _id: issue._id, open: 'false' });
			setFresh(issue._id);
			play('tap');
		},
		onEdit: () => {
			setUpdate({ _id: issue._id });
			setForm('update');
			document.getElementById('it-console')?.scrollIntoView({ block: 'start' });
		},
		onDelete: () => {
			setDeleteId(issue._id);
			setForm('delete');
			document.getElementById('it-console')?.scrollIntoView({ block: 'start' });
		},
	});

	const column_ = (list: Issue[], empty: string, label: string) =>
		issues === null ? (
			<p className="it-empty">Reading the board…</p>
		) : list.length === 0 ? (
			<p className="it-empty">{empty}</p>
		) : (
			<ul className="it-cards" aria-label={label}>
				{list.map(issue => (
					<Card key={issue._id} issue={issue} fresh={fresh === issue._id} {...actions(issue)} />
				))}
			</ul>
		);

	return (
		<BackendPage
			slug={SLUG}
			consoleTitle={
				<span id="it-console">
					Maintenance board <span className="it-project">/{project}</span>
				</span>
			}
			data
			onReset={() => void load()}
			flow={last ? { method: last.method, path: last.path, body: last.body, status: last.status } : { ...example, example: true }}
			routes={[
				{ method: 'GET', path: '/api/issues/:project', does: 'Every issue of the project; any field in the query filters, e.g. ?open=false&assigned_to=Joe.', example: '/api/issues/apitest?open=true' },
				{ method: 'POST', path: '/api/issues/:project', does: 'Creates an issue. Required: issue_title, issue_text, created_by. Optional: assigned_to, status_text.', example: 'issue_title=Fix&issue_text=Slow&created_by=Ada' },
				{ method: 'PUT', path: '/api/issues/:project', does: 'Updates the issue with _id; send any fields, and open=false to close it. Answers “successfully updated”, “no updated field sent” or “could not update …”.', example: '_id=…&open=false' },
				{ method: 'DELETE', path: '/api/issues/:project', does: 'Deletes the issue with _id. Without one: “_id error”.', example: '_id=…' },
			]}
			work={
				<>
					<form
						className="it-project-form"
						onSubmit={e => {
							e.preventDefault();
							const name = projectDraft.trim();
							if (name) navigate(`/issue-tracker/${encodeURIComponent(name)}`);
						}}
					>
						<Field id="it-project" label="Project" hint="Each project has its own board and its own address.">
							{p => <TextInput {...p} mono autoComplete="off" spellCheck={false} value={projectDraft} onChange={e => setProjectDraft(e.target.value)} />}
						</Field>
						<PressButton type="submit">Open board</PressButton>
					</form>
					<Tabs
						label="Forms"
						idPrefix="it"
						value={form}
						onChange={setForm}
						tabs={[
							{
								id: 'new',
								label: 'New issue',
								panel: (
									<form
										id="newIssue"
										className="ps-be-form"
										onSubmit={async e => {
											const data = read(e);
											const f = e.currentTarget;
											const res = await send('POST', data);
											if (res.ok) {
												f.reset();
												setColumn('open');
												setFresh((res.body as Issue)?._id);
												play('stamp');
											}
										}}
									>
										<Field label="Title">{p => <TextInput {...p} name="issue_title" required />}</Field>
										<Field label="Text">{p => <TextArea {...p} name="issue_text" rows={3} required />}</Field>
										<div className="ps-be-form__pair">
											<Field label="Created by">{p => <TextInput {...p} name="created_by" required />}</Field>
											<Field label="Assigned to (optional)">{p => <TextInput {...p} name="assigned_to" />}</Field>
										</div>
										<Field label="Status text (optional)">{p => <TextInput {...p} name="status_text" />}</Field>
										<div className="ps-be-form__row">
											<PressButton type="submit" variant="primary" busy={last?.pending}>
												Pin the issue
											</PressButton>
										</div>
									</form>
								),
							},
							{
								id: 'update',
								label: 'Update',
								panel: (
									<form
										id="testForm2"
										className="ps-be-form"
										onSubmit={async e => {
											const data = read(e);
											const res = await send('PUT', data);
											if (res.ok) {
												if (data.open === 'false') setFresh(data._id);
												play('tap');
											}
										}}
									>
										<Field label="Issue id" hint="Edit on a card fills this in">
											{p => <TextInput {...p} name="_id" mono required autoComplete="off" value={update._id ?? ''} onChange={e => setUpdate(u => ({ ...u, _id: e.target.value }))} />}
										</Field>
										<Field label="Title">{p => <TextInput {...p} name="issue_title" />}</Field>
										<Field label="Text">{p => <TextArea {...p} name="issue_text" rows={2} />}</Field>
										<div className="ps-be-form__pair">
											<Field label="Created by">{p => <TextInput {...p} name="created_by" />}</Field>
											<Field label="Assigned to">{p => <TextInput {...p} name="assigned_to" />}</Field>
										</div>
										<Field label="Status text">{p => <TextInput {...p} name="status_text" />}</Field>
										<label className="ps-be-check">
											<input type="checkbox" name="open" value="false" /> Close the issue
										</label>
										<p className="ps-be-note">Only the fields you fill in change.</p>
										<div className="ps-be-form__row">
											<PressButton type="submit" variant="primary" busy={last?.pending}>
												Update issue
											</PressButton>
										</div>
									</form>
								),
							},
							{
								id: 'delete',
								label: 'Delete',
								panel: (
									<form
										id="testForm3"
										className="ps-be-form"
										onSubmit={async e => {
											const data = read(e);
											const res = await send('DELETE', data);
											if (res.ok) {
												setDeleteId('');
												play('stamp');
											}
										}}
									>
										<Field label="Issue id" hint="Delete on a card fills this in">
											{p => <TextInput {...p} name="_id" mono autoComplete="off" value={deleteId} onChange={e => setDeleteId(e.target.value)} />}
										</Field>
										<div className="ps-be-form__row">
											<PressButton type="submit" variant="primary" busy={last?.pending}>
												Delete issue
											</PressButton>
										</div>
									</form>
								),
							},
						]}
					/>
				</>
			}
			result={<RequestTicket {...ticketProps(last, example)} />}
			below={
				<section className="ps-be-section it-board" aria-labelledby="it-board-title" id="issueDisplay">
					<div className="ps-be-section__head">
						<h2 className="ps-be-section__title" id="it-board-title">
							Board for {project}
						</h2>
					</div>
					<div className="it-filters" role="group" aria-label="Filter the board">
						<Field id="it-f-open" label="Show">
							{p => (
								<Select {...p} value={filter.open} onChange={e => setFilter(f => ({ ...f, open: e.target.value }))}>
									<option value="">Open and closed</option>
									<option value="true">Open only</option>
									<option value="false">Closed only</option>
								</Select>
							)}
						</Field>
						<Field id="it-f-by" label="Created by">
							{p => <TextInput {...p} value={filter.created_by} onChange={e => setFilter(f => ({ ...f, created_by: e.target.value }))} />}
						</Field>
						<Field id="it-f-to" label="Assigned to">
							{p => <TextInput {...p} value={filter.assigned_to} onChange={e => setFilter(f => ({ ...f, assigned_to: e.target.value }))} />}
						</Field>
						<p className="it-query">
							<span className="ps-k-method ps-k-method--get">GET</span> <code>{pathFor(project)}{query ? `?${query}` : ''}</code>
						</p>
					</div>
					<div className="it-columns" data-show={column}>
						<div className="it-switch" role="group" aria-label="Column">
							{(['open', 'closed'] as const).map(c => (
								<button key={c} type="button" className="ps-be-tab" aria-pressed={column === c} onClick={() => setColumn(c)}>
									<span className="ps-be-tab__badge" aria-hidden="true">
										{c === 'open' ? open.length : closed.length}
									</span>
									{c === 'open' ? 'Open' : 'Closed'}
								</button>
							))}
						</div>
						<div className="it-column it-column--open">
							<h3 className="it-column__title">
								Open <span className="it-column__count">{open.length}</span>
							</h3>
							{column_(open, 'No open issues on this line.', 'Open issues')}
						</div>
						<div className="it-column it-column--closed">
							<h3 className="it-column__title">
								Closed <span className="it-column__count">{closed.length}</span>
							</h3>
							{column_(closed, 'Nothing closed yet.', 'Closed issues')}
						</div>
					</div>
				</section>
			}
		/>
	);
}

/** 22 Issue Tracker: the maintenance board, one per project at /issue-tracker/:project. */
export default function IssueTracker() {
	return (
		<Routes>
			<Route index element={<Navigate to="apitest" replace />} />
			<Route path=":project" element={<Board />} />
		</Routes>
	);
}
