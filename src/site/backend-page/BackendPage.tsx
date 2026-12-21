import { useCallback, useRef, useState, type ReactNode } from 'react';
import { USE_NODE, apiFetch, resetProject } from '../../backend/client';
import { Console, PressButton, RequestTicket, type HttpMethod, type RequestTicketProps } from '../kit';
import { Sprite } from '../art/Sprite';
import { icons } from '../art/icons';
import { FlowSection } from './FlowSection';
import type { FlowRequest } from '../flow/types';
import './backend-page.css';

/** One request the page made and what came back, for the RequestTicket and the Request Flow. */
export interface ApiCall {
	method: HttpMethod;
	path: string;
	body?: Record<string, string | number | boolean | undefined>;
	status?: number;
	response?: unknown;
	pending?: boolean;
	error?: string;
}

/**
 * Calls the project's API and keeps the last call. `call` resolves with the status and parsed body (or
 * the plain text the API answered with); a network or worker failure resolves with status 0.
 */
export function useApi(slug: string) {
	const [last, setLast] = useState<ApiCall>();
	const seq = useRef(0);
	const call = useCallback(
		async <T = unknown,>(
			method: HttpMethod,
			path: string,
			options: { body?: Record<string, string>; form?: FormData; shown?: ApiCall['body']; record?: boolean } = {},
		): Promise<{ status: number; ok: boolean; body: T }> => {
			const id = ++seq.current;
			const record = options.record ?? true;
			const shown = options.shown ?? options.body;
			if (record) setLast({ method, path, body: shown, pending: true });
			const init: RequestInit = { method };
			if (options.form) init.body = options.form;
			else if (options.body) {
				init.headers = { 'content-type': 'application/x-www-form-urlencoded' };
				init.body = new URLSearchParams(options.body).toString();
			}
			try {
				const res = await apiFetch(slug, path, init);
				const raw = await res.text();
				let body: unknown = raw;
				try {
					body = JSON.parse(raw);
				} catch {
					// a plain text answer, shown verbatim
				}
				if (record && id === seq.current) setLast({ method, path, body: shown, status: res.status, response: body });
				return { status: res.status, ok: res.ok, body: body as T };
			} catch (err) {
				const message = err instanceof Error ? err.message : String(err);
				if (record && id === seq.current) setLast({ method, path, body: shown, error: `The in-browser backend didn’t answer: ${message}` });
				return { status: 0, ok: false, body: undefined as T };
			}
		},
		[slug],
	);
	return { last, call };
}

/** The last call as RequestTicket props; before the first call, the page's example request, unsent. */
export function ticketProps(last: ApiCall | undefined, example: { method: HttpMethod; path: string; body?: ApiCall['body'] }): RequestTicketProps {
	if (!last) return { ...example };
	return { method: last.method, path: last.path, body: last.body, status: last.status, response: last.response, pending: last.pending, error: last.error };
}

export interface ApiRoute {
	method: HttpMethod;
	path: string;
	/** What it does, in one plain sentence. */
	does: string;
	/** A request to copy, e.g. `/api/timestamp/2015-12-25` or `url=https://www.freecodecamp.org`. */
	example?: string;
}

function CopyExample({ text }: { text: string }) {
	const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle');
	const timer = useRef<number>(undefined);
	const copy = async () => {
		window.clearTimeout(timer.current);
		try {
			await navigator.clipboard.writeText(text);
			setState('done');
		} catch {
			setState('failed');
		}
		timer.current = window.setTimeout(() => setState('idle'), 1800);
	};
	return (
		<button type="button" className="ps-be-api__copy" onClick={copy}>
			{state === 'done' ? 'Copied' : state === 'failed' ? 'Select to copy' : 'Copy'}
			<span className="ps-visually-hidden"> example {text}</span>
		</button>
	);
}

/** Every route of the API as method and path, with what it does and a copyable example. */
export function ApiCard({ routes }: { routes: ApiRoute[] }) {
	return (
		<section className="ps-be-section ps-be-api" aria-labelledby="ps-be-api-title">
			<h2 className="ps-be-section__title" id="ps-be-api-title">
				API
			</h2>
			<ul className="ps-be-api__list">
				{routes.map(r => (
					<li key={`${r.method} ${r.path}`} className="ps-be-api__route">
						<p className="ps-be-api__line">
							<span className={`ps-k-method ps-k-method--${r.method.toLowerCase()}`}>{r.method}</span>
							<code className="ps-be-api__path">{r.path}</code>
						</p>
						<p className="ps-be-api__does">{r.does}</p>
						{r.example && (
							<p className="ps-be-api__example">
								<span className="ps-be-api__label">Example</span>
								<code>{r.example}</code>
								<CopyExample text={r.example} />
							</p>
						)}
					</li>
				))}
			</ul>
		</section>
	);
}

/** "Reset this project's data", confirmed inline with a second press. */
export function ResetData({ slug, onReset, doneText = 'Data deleted. This project starts empty again.' }: { slug: string; onReset?: () => void; doneText?: string }) {
	const [stage, setStage] = useState<'idle' | 'confirm' | 'busy' | 'done'>('idle');
	if (stage === 'confirm' || stage === 'busy') {
		return (
			<div className="ps-be-reset" role="group" aria-label="Confirm reset">
				<p className="ps-be-reset__ask">{USE_NODE ? 'Delete everything in the local Node server’s database for this project? This can’t be undone.' : 'Delete everything this project stored in this browser? This can’t be undone.'}</p>
				<PressButton
					id="reset-data-confirm"
					variant="primary"
					busy={stage === 'busy'}
					onClick={async () => {
						setStage('busy');
						await resetProject(slug);
						setStage('done');
						onReset?.();
					}}
				>
					Delete the data
				</PressButton>
				<PressButton variant="quiet" onClick={() => setStage('idle')}>
					Keep it
				</PressButton>
			</div>
		);
	}
	return (
		<div className="ps-be-reset">
			<PressButton id="reset-data" onClick={() => setStage('confirm')}>
				Reset this project’s data
			</PressButton>
			<p className="ps-be-reset__done" role="status">
				{stage === 'done' && doneText}
			</p>
		</div>
	);
}

export interface BackendPageProps {
	slug: string;
	/** Title on the console's strip ("Try it" by default). */
	consoleTitle?: ReactNode;
	/** The console's working side (form) and result side (ticket, object). */
	work: ReactNode;
	result: ReactNode;
	/** Wide content between the console and the Request Flow (lists, boards). */
	below?: ReactNode;
	/** The request for the Request Flow: the last one made, or the example before the first. */
	flow: FlowRequest;
	routes: ApiRoute[];
	/** Data-backed projects get "Reset this project's data". */
	data?: boolean;
	onReset?: () => void;
	/** An extra honest note on what the in-browser backend does differently, shown in the footer line. */
	note?: ReactNode;
	className?: string;
}

/**
 * The backend template (screens.md): the console with the "Try it" form on the left and the response on
 * the right, then the Request Flow for this service, then the API card, then one line on where it runs.
 */
export function BackendPage({ slug, consoleTitle = 'Try it', work, result, below, flow, routes, data, onReset, note, className = '' }: BackendPageProps) {
	const icon = icons[slug];
	return (
		<div className={`ps-be ${className}`}>
			<Console
				title={consoleTitle}
				aside={icon ? <Sprite art={icon} scale={2} className="ps-be__icon" /> : undefined}
				className="ps-be__console"
			>
				<div className="ps-be-try">
					<div className="ps-be-try__work">{work}</div>
					<div className="ps-be-try__result">{result}</div>
				</div>
			</Console>
			{below}
			<FlowSection service={slug} request={flow} />
			<ApiCard routes={routes} />
			<footer className="ps-be-foot">
				<p className="ps-be-foot__where">
					{USE_NODE
						? 'This page is talking to the real Node server (VITE_BACKEND=node); data lives in that server’s database.'
						: data
							? 'This backend runs in your browser, in a service worker; data lives in this browser only.'
							: 'This backend runs in your browser, in a service worker; nothing is stored.'}
					{note && <> {note}</>}
				</p>
				{data && <ResetData slug={slug} onReset={onReset} />}
			</footer>
		</div>
	);
}

export { RequestTicket };
