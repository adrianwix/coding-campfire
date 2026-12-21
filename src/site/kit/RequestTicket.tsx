import { useState } from 'react';
import { JsonView } from './JsonView';
import { SourceTag, type Source } from './SourceTag';
import { StatusLamp } from './StatusLamp';
import { useT } from '../i18n';
import { kitMessages } from './i18n';
import './kit.css';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

export interface RequestTicketProps {
	method: HttpMethod;
	/** The path actually requested, query string included, e.g. `/api/convert?input=4gal`. */
	path: string;
	/** Form or JSON body that was sent, shown as key = value lines. */
	body?: Record<string, string | number | boolean | undefined>;
	/** Response status; leave out while there is no response yet. */
	status?: number;
	/** The parsed JSON, or the plain text the API answered with. */
	response?: unknown;
	/** The request is in flight. */
	pending?: boolean;
	/** A network or service-worker failure (not an API error response). */
	error?: string;
	source?: Source;
}

function statusState(status: number | undefined, pending: boolean | undefined, error: string | undefined) {
	if (pending) return 'working' as const;
	if (error) return 'error' as const;
	if (status === undefined) return 'idle' as const;
	return status < 400 ? ('ok' as const) : ('error' as const);
}

/**
 * The request and its response as a two-part ticket: method, route and payload on the top half, status
 * and the response body below the perforation. A polite live region. Copy puts the path on the clipboard.
 */
export function RequestTicket({ method, path, body, status, response, pending, error, source = 'live' }: RequestTicketProps) {
	const [copied, setCopied] = useState(false);
	const { t } = useT(kitMessages);
	const lamp = statusState(status, pending, error);
	const copy = async () => {
		try {
			await navigator.clipboard.writeText(path);
			setCopied(true);
			window.setTimeout(() => setCopied(false), 1600);
		} catch {
			setCopied(false);
		}
	};
	const sent = body ? Object.entries(body).filter(([, v]) => v !== undefined && v !== '') : [];
	return (
		<article className="ps-k-ticket" aria-label={t('ticket.label')}>
			<div className="ps-k-ticket__top">
				<div className="ps-k-ticket__head">
					<SourceTag source={source} />
					<button type="button" className="ps-k-ticket__copy" onClick={copy}>
						{copied ? t('ticket.copied') : t('ticket.copy')}
					</button>
				</div>
				<p className="ps-k-ticket__line">
					<span className={`ps-k-method ps-k-method--${method.toLowerCase()}`}>{method}</span>
					<code className="ps-k-ticket__path">{path}</code>
				</p>
				{sent.length > 0 && (
					<dl className="ps-k-ticket__body">
						{sent.map(([k, v]) => (
							<div key={k}>
								<dt>{k}</dt>
								<dd>{String(v)}</dd>
							</div>
						))}
					</dl>
				)}
			</div>
			<div className="ps-k-ticket__bottom" aria-live="polite">
				<p className="ps-k-ticket__status">
					<StatusLamp state={lamp}>
						{pending ? t('ticket.sending') : error ? t('ticket.failed') : status === undefined ? t('ticket.notSent') : `${status}`}
					</StatusLamp>
				</p>
				{error ? (
					<p className="ps-k-ticket__error">{error}</p>
				) : response !== undefined && !pending ? (
					<JsonView value={response} label={t('ticket.body')} />
				) : null}
			</div>
		</article>
	);
}
