import { useEffect, useRef, useState } from 'react';
import { BackendPage, ticketProps, useApi } from '../../../site/backend-page/BackendPage';
import { DepartureBoard, ExampleChips, Field, PressButton, RequestTicket, TextInput } from '../../../site/kit';
import { Sprite } from '../../../site/art/Sprite';
import { useReducedMotion } from '../../../site/art/useScenery';
import { useSound } from '../../../site/sound';
import { clockArt } from './src/ui/clockArt';
import './src/ui/timestamp.css';

const SLUG = 'timestamp-microservice';
const EXAMPLE = { method: 'GET' as const, path: '/api/timestamp/2015-12-25' };

interface Stamp {
	unix: number | null;
	utc: string;
}

const pathFor = (date: string) => `/api/timestamp${date ? '/' + encodeURIComponent(date) : ''}`;
const minutesOf = (unix: number) => {
	const d = new Date(unix);
	return d.getUTCHours() * 60 + d.getUTCMinutes();
};
const pad = (n: number) => String(n).padStart(2, '0');

/** The clock's minutes, stepping to a new time in four steps (instantly with reduced motion). */
function useSteppedMinutes(target: number | null, reduced: boolean): number | null {
	const [shown, setShown] = useState(target);
	const from = useRef(target);
	useEffect(() => {
		const start = from.current;
		from.current = target;
		if (target === null || start === null || reduced) {
			setShown(target);
			return;
		}
		// Go the short way round the dial.
		let delta = (((target - start) % 720) + 720) % 720;
		if (delta > 360) delta -= 720;
		const timers = [1, 2, 3, 4].map(step =>
			window.setTimeout(() => setShown(step === 4 ? target : start + (delta * step) / 4), step * 70),
		);
		return () => timers.forEach(t => window.clearTimeout(t));
	}, [target, reduced]);
	return shown;
}

/** 16 Timestamp Microservice: the station clock. */
export default function Timestamp() {
	const { last, call } = useApi(SLUG);
	const [date, setDate] = useState('');
	const [stamp, setStamp] = useState<Stamp>();
	const reduced = useReducedMotion();
	const { play } = useSound();

	const run = async (value: string) => {
		const res = await call<Stamp>('GET', pathFor(value));
		if (res.status === 0) return;
		setStamp(res.body);
		if (typeof res.body?.unix === 'number' && value !== '') play('bell');
	};

	// The clock shows the time now on arrival: a real request, like any other.
	const started = useRef(false);
	useEffect(() => {
		if (started.current) return;
		started.current = true;
		void run('');
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const valid = stamp && typeof stamp.unix === 'number';
	const minutes = useSteppedMinutes(valid ? minutesOf(stamp.unix!) : null, reduced);
	const time = valid ? new Date(stamp.unix!) : null;

	return (
		<BackendPage
			slug={SLUG}
			consoleTitle="Station clock"
			flow={last ? { method: last.method, path: last.path, status: last.status } : { ...EXAMPLE, example: true }}
			routes={[
				{
					method: 'GET',
					path: '/api/timestamp/:date?',
					does: 'Parses a date, or Unix time in seconds, and answers with Unix milliseconds and the UTC date. No date means now.',
					example: '/api/timestamp/2015-12-25',
				},
			]}
			work={
				<>
					<form
						id="timestamp-form"
						className="ps-be-form"
						onSubmit={e => {
							e.preventDefault();
							void run(date.trim());
						}}
					>
						<Field
							id="date_input"
							label="Date or Unix time"
							hint="A date such as 2015-12-25, or Unix time in seconds. Leave it empty for the time now."
						>
							{p => (
								<TextInput
									{...p}
									name="date"
									mono
									autoComplete="off"
									spellCheck={false}
									placeholder="2015-12-25"
									value={date}
									onChange={e => setDate(e.target.value)}
								/>
							)}
						</Field>
						<div className="ps-be-form__row">
							<PressButton type="submit" variant="primary" busy={last?.pending}>
								Get timestamp
							</PressButton>
						</div>
					</form>
					<ExampleChips
						examples={[{ value: '', label: 'now' }, '2015-12-25', '1451001600', '05 October 2011, GMT', 'this-is-not-a-date']}
						onPick={value => {
							setDate(value);
							void run(value);
						}}
					/>
				</>
			}
			result={
				<>
					<div className="ts-clock">
						<Sprite
							art={clockArt(minutes === null ? null : Math.round(minutes))}
							scale={5}
							className="ts-clock__face"
						/>
						<p className="ts-clock__time" aria-hidden="true">
							{time ? `${pad(time.getUTCHours())}:${pad(time.getUTCMinutes())}` : '--:--'}
							<span className="ts-clock__zone">UTC</span>
						</p>
					</div>
					<DepartureBoard
						title="Platform clock"
						flipKey={stamp ? `${stamp.unix}` : undefined}
						empty="Pick a date or press Get timestamp"
						rows={
							!stamp
								? []
								: valid
									? [
											{ label: 'UTC', value: stamp.utc },
											{ label: 'Unix ms', value: String(stamp.unix), mono: true },
										]
									: [{ label: 'Date', value: 'Not a date this service can read', tone: 'error' }]
						}
					/>
					<RequestTicket {...ticketProps(last, EXAMPLE)} />
				</>
			}
		/>
	);
}
