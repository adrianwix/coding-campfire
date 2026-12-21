import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { BackendPage, ticketProps, useApi } from '../../../site/backend-page/BackendPage';
import { Field, PressButton, RequestTicket, TextInput } from '../../../site/kit';
import { useSound } from '../../../site/sound';
import './src/ui/exercise.css';

const SLUG = 'exercise-tracker';
const EXAMPLE = { method: 'POST' as const, path: '/api/exercise/new-user', body: { username: 'alice' } };

interface User {
	_id: string;
	username: string;
}
interface Trip {
	description: string;
	duration: number;
	date?: string;
}
interface Log extends User {
	count?: number;
	log: Trip[];
}

type Step = 'user' | 'add' | 'log';
const STEPS: { id: Step; n: number; label: string }[] = [
	{ id: 'user', n: 1, label: 'New passenger' },
	{ id: 'add', n: 2, label: 'Log a trip' },
	{ id: 'log', n: 3, label: 'Timetable' },
];

/** What the API answers on failure: a plain text message or `{ error }`. */
const errorOf = (body: unknown): string | null => {
	if (typeof body === 'string') return body;
	if (body && typeof body === 'object' && 'error' in body) return String((body as { error: unknown }).error);
	return null;
};

/** Stored dates are ISO dates, or epoch milliseconds when none was given. */
function showDate(value?: string): string {
	if (!value) return '–';
	const date = /^\d+$/.test(value) ? new Date(Number(value)) : new Date(value);
	if (Number.isNaN(date.getTime())) return value;
	return date.toISOString().slice(0, 10);
}

const form = (e: FormEvent<HTMLFormElement>) => {
	e.preventDefault();
	const out: Record<string, string> = {};
	new FormData(e.currentTarget).forEach((v, k) => {
		if (typeof v === 'string') out[k] = v.trim();
	});
	return out;
};

/** 19 Exercise Tracker: the training timetable. */
export default function ExerciseTracker() {
	const { last, call } = useApi(SLUG);
	const { play } = useSound();
	const [step, setStep] = useState<Step>('user');
	const [userId, setUserId] = useState('');
	const [users, setUsers] = useState<User[] | null>(null);
	const [log, setLog] = useState<Log | null>(null);
	const [errors, setErrors] = useState<Partial<Record<Step, string>>>({});
	const [fresh, setFresh] = useState(0);
	const tabs = useRef<(HTMLButtonElement | null)[]>([]);

	const loadUsers = useCallback(async () => {
		const res = await call<User[]>('GET', '/api/exercise/users', { record: false });
		setUsers(Array.isArray(res.body) ? res.body : []);
	}, [call]);
	useEffect(() => void loadUsers(), [loadUsers]);

	const fail = (where: Step, body: unknown) => setErrors(e => ({ ...e, [where]: errorOf(body) ?? 'The service didn’t accept that.' }));
	const clear = (where: Step) => setErrors(e => ({ ...e, [where]: undefined }));

	const usePassenger = (id: string) => {
		setUserId(id);
		clear('add');
		clear('log');
	};

	const onKeyTabs = (e: KeyboardEvent, i: number) => {
		const to = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? 2 : null;
		if (to === null) return;
		e.preventDefault();
		const next = (to + 3) % 3;
		setStep(STEPS[next].id);
		tabs.current[next]?.focus();
	};

	return (
		<BackendPage
			slug={SLUG}
			consoleTitle="Training timetable"
			data
			onReset={() => {
				setUsers([]);
				setLog(null);
				setUserId('');
			}}
			flow={last ? { method: last.method, path: last.path, body: last.body, status: last.status } : { ...EXAMPLE, example: true }}
			routes={[
				{ method: 'POST', path: '/api/exercise/new-user', does: 'Creates a passenger. Form field: username. Answers with username and _id.', example: 'username=alice' },
				{ method: 'GET', path: '/api/exercise/users', does: 'Lists every passenger with username and _id.', example: '/api/exercise/users' },
				{
					method: 'POST',
					path: '/api/exercise/add',
					does: 'Logs a trip. Form fields: userId, description, duration (minutes) and an optional date (yyyy-mm-dd).',
					example: 'userId=…&description=run&duration=30&date=2018-01-10',
				},
				{
					method: 'GET',
					path: '/api/exercise/log',
					does: 'A passenger’s trips with their count; from, to (yyyy-mm-dd) and limit narrow it down.',
					example: '/api/exercise/log?userId=…&from=2018-01-01&limit=5',
				},
			]}
			work={
				<div className="ex-steps">
					<div className="ex-tabs" role="tablist" aria-label="Steps">
						{STEPS.map((s, i) => (
							<button
								key={s.id}
								ref={el => {
									tabs.current[i] = el;
								}}
								type="button"
								role="tab"
								id={`ex-tab-${s.id}`}
								aria-controls={`ex-panel-${s.id}`}
								aria-selected={step === s.id}
								tabIndex={step === s.id ? 0 : -1}
								className="ex-tab"
								onClick={() => setStep(s.id)}
								onKeyDown={e => onKeyTabs(e, i)}
							>
								<span className="ex-tab__n" aria-hidden="true">
									{s.n}
								</span>
								{s.label}
							</button>
						))}
					</div>

					<div role="tabpanel" id="ex-panel-user" aria-labelledby="ex-tab-user" hidden={step !== 'user'} className="ex-panel">
						<form
							id="new-user"
							className="ps-be-form"
							aria-describedby={errors.user ? 'ex-err-user' : undefined}
							onSubmit={async e => {
								const data = form(e);
								const res = await call<User>('POST', '/api/exercise/new-user', { body: data });
								if (res.ok && res.body?._id) {
									clear('user');
									usePassenger(res.body._id);
									void loadUsers();
								} else fail('user', res.body);
							}}
						>
							<Field id="uname" label="Username" error={errors.user}>
								{p => <TextInput {...p} name="username" autoComplete="off" spellCheck={false} placeholder="alice" />}
							</Field>
							<div className="ps-be-form__row">
								<PressButton type="submit" variant="primary" busy={last?.pending}>
									Add passenger
								</PressButton>
							</div>
						</form>
					</div>

					<div role="tabpanel" id="ex-panel-add" aria-labelledby="ex-tab-add" hidden={step !== 'add'} className="ex-panel">
						<form
							id="add-exercise"
							className="ps-be-form"
							onSubmit={async e => {
								const data = form(e);
								const res = await call<Log>('POST', '/api/exercise/add', { body: data });
								if (res.ok && res.body?.log) {
									clear('add');
									setLog(res.body);
									setFresh(n => n + 1);
									play('chirp');
								} else fail('add', res.body);
							}}
						>
							<Field id="uid" label="Passenger id" hint="Filled in when you add or pick a passenger">
								{p => <TextInput {...p} name="userId" mono autoComplete="off" spellCheck={false} value={userId} onChange={e => setUserId(e.target.value)} />}
							</Field>
							<Field id="desc" label="Description">
								{p => <TextInput {...p} name="description" autoComplete="off" placeholder="Morning run" />}
							</Field>
							<div className="ps-be-form__pair">
								<Field id="dur" label="Minutes">
									{p => <TextInput {...p} name="duration" inputMode="numeric" mono autoComplete="off" placeholder="30" />}
								</Field>
								<Field id="dat" label="Date (optional)" hint="yyyy-mm-dd; empty is today">
									{p => <TextInput {...p} name="date" mono autoComplete="off" placeholder="2018-01-10" />}
								</Field>
							</div>
							{errors.add && (
								<p className="ex-error" role="alert">
									{errors.add}
								</p>
							)}
							<div className="ps-be-form__row">
								<PressButton type="submit" variant="primary" busy={last?.pending}>
									Log trip
								</PressButton>
							</div>
						</form>
					</div>

					<div role="tabpanel" id="ex-panel-log" aria-labelledby="ex-tab-log" hidden={step !== 'log'} className="ex-panel">
						<form
							id="get-log"
							className="ps-be-form"
							onSubmit={async e => {
								const data = form(e);
								const q = new URLSearchParams(Object.entries(data).filter(([, v]) => v !== ''));
								const res = await call<Log>('GET', `/api/exercise/log?${q}`);
								if (res.ok && res.body?.log && !errorOf(res.body)) {
									clear('log');
									setLog(res.body);
									setFresh(0);
								} else fail('log', res.body);
							}}
						>
							<Field id="log-uid" label="Passenger id">
								{p => <TextInput {...p} name="userId" mono autoComplete="off" spellCheck={false} value={userId} onChange={e => setUserId(e.target.value)} />}
							</Field>
							<div className="ps-be-form__pair">
								<Field id="log-from" label="From (optional)">
									{p => <TextInput {...p} name="from" mono autoComplete="off" placeholder="2018-01-01" />}
								</Field>
								<Field id="log-to" label="To (optional)">
									{p => <TextInput {...p} name="to" mono autoComplete="off" placeholder="2018-12-31" />}
								</Field>
							</div>
							<Field id="log-limit" label="Limit (optional)" hint="How many of the newest trips">
								{p => <TextInput {...p} name="limit" inputMode="numeric" mono autoComplete="off" placeholder="10" />}
							</Field>
							{errors.log && (
								<p className="ex-error" role="alert">
									{errors.log}
								</p>
							)}
							<div className="ps-be-form__row">
								<PressButton type="submit" variant="primary" busy={last?.pending}>
									Show timetable
								</PressButton>
							</div>
						</form>
					</div>
				</div>
			}
			result={<RequestTicket {...ticketProps(last, EXAMPLE)} />}
			below={
				<div className="ex-below">
					<section className="ps-be-section ex-table" aria-labelledby="ex-log-title">
						<div className="ps-be-section__head">
							<h2 className="ps-be-section__title" id="ex-log-title">
								Timetable
							</h2>
							{log && (
								<p className="ex-count">
									{log.username}: {log.count ?? log.log.length} {(log.count ?? log.log.length) === 1 ? 'trip' : 'trips'}
								</p>
							)}
						</div>
						{!log ? (
							<p className="ex-empty">Log a trip or show a passenger’s timetable to see it here.</p>
						) : log.log.length === 0 ? (
							<p className="ex-empty">No trips logged yet.</p>
						) : (
							<div className="ex-board">
								<table>
									<thead>
										<tr>
											<th scope="col">Date</th>
											<th scope="col">Description</th>
											<th scope="col" className="is-num">
												Minutes
											</th>
										</tr>
									</thead>
									<tbody>
										{log.log.map((trip, i) => (
											<tr key={`${i}-${trip.description}`} data-new={i === 0 && fresh > 0 ? fresh : undefined}>
												<td>{showDate(trip.date)}</td>
												<td>{trip.description}</td>
												<td className="is-num">{trip.duration}</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						)}
					</section>
					<section className="ps-be-section ex-users" aria-labelledby="ex-users-title">
						<h2 className="ps-be-section__title" id="ex-users-title">
							Passengers
						</h2>
						{users === null ? (
							<p className="ex-empty">Reading the passenger list…</p>
						) : users.length === 0 ? (
							<p className="ex-empty">No passengers yet. Add one in step 1.</p>
						) : (
							<ul className="ex-users__list">
								{users.map(u => (
									<li key={u._id}>
										<span className="ex-users__name">{u.username}</span>
										<code className="ex-users__id">{u._id}</code>
										<PressButton
											variant={u._id === userId ? 'primary' : 'secondary'}
											aria-pressed={u._id === userId}
											onClick={() => usePassenger(u._id)}
										>
											{u._id === userId ? 'Chosen' : 'Use this passenger'}
										</PressButton>
									</li>
								))}
							</ul>
						)}
					</section>
				</div>
			}
		/>
	);
}
