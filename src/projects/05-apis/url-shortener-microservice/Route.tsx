import { useState, type MouseEvent } from 'react';
import { apiBase, apiFetch, USE_NODE, workerControls } from '../../../backend/client';
import { BackendPage, ticketProps, useApi } from '../../../site/backend-page/BackendPage';
import { ExampleChips, Field, PressButton, RequestTicket, TextInput } from '../../../site/kit';
import { useSound } from '../../../site/sound';
import './src/ui/url-shortener.css';

const SLUG = 'url-shortener-microservice';
const EXAMPLE = { method: 'POST' as const, path: '/api/shorturl/new', body: { url: 'https://www.freecodecamp.org' } };

interface Created {
	original_url: string;
	short_url: string;
}

const shortHref = (n: string) => `${apiBase(SLUG)}/api/shorturl/${n}`;

/** Following a short link is a real navigation, answered by the worker with a redirect. Before the worker
 *  controls the page, read the redirect from the in-page backend instead. */
async function visit(short: string, e: MouseEvent) {
	if (USE_NODE || workerControls()) return; // a plain navigation: the Node server or the worker answers with the redirect
	e.preventDefault();
	const res = await apiFetch(SLUG, `/api/shorturl/${short}`, { redirect: 'manual' });
	const location = res.headers.get('location');
	if (location && /^https?:$/.test(new URL(location, window.location.href).protocol)) window.location.href = location;
}

function Plate({ link, flips }: { link: Created; flips: number }) {
	const [copied, setCopied] = useState('');
	const full = new URL(shortHref(link.short_url), window.location.href).href;
	const copy = async () => {
		try {
			await navigator.clipboard.writeText(full);
			setCopied('Short link copied.');
		} catch {
			setCopied('Copying was blocked; select the link to copy it.');
		}
	};
	return (
		<div className="us-plate-wrap">
			<div key={flips} className="us-plate" data-flip={flips > 0 || undefined}>
				<span className="us-plate__word">Platform</span>
				<span className="us-plate__number">{link.short_url}</span>
			</div>
			<p className="us-plate__to">
				<span className="us-plate__label">Goes to</span>
				<span className="us-plate__url">{link.original_url}</span>
			</p>
			<p className="us-plate__short">
				<code>/api/shorturl/{link.short_url}</code>
			</p>
			<div className="ps-be-form__row">
				<a className="ps-k-button ps-k-button--secondary" href={shortHref(link.short_url)} onClick={e => void visit(link.short_url, e)}>
					<span>Open</span>
				</a>
				<PressButton onClick={copy}>Copy</PressButton>
				<span className="us-copied" role="status">
					{copied}
				</span>
			</div>
		</div>
	);
}

/** 18 URL Shortener: the platform number board. */
export default function UrlShortener() {
	const { last, call } = useApi(SLUG);
	const [url, setUrl] = useState('https://www.freecodecamp.org');
	const [created, setCreated] = useState<Created[]>([]);
	const [invalid, setInvalid] = useState(false);
	const { play } = useSound();

	const shorten = async (value: string) => {
		const res = await call<Created | { error: string }>('POST', '/api/shorturl/new', { body: { url: value } });
		if (res.status === 0) return;
		if (res.body && typeof res.body === 'object' && 'short_url' in res.body) {
			setInvalid(false);
			setCreated(list => [res.body as Created, ...list]);
			play('punch');
		} else {
			setInvalid(true);
		}
	};

	const latest = created[0];

	return (
		<BackendPage
			slug={SLUG}
			consoleTitle="Platform numbers"
			data
			onReset={() => setCreated([])}
			note="Each host name is checked with DNS-over-HTTPS, so the name you enter is sent to cloudflare-dns.com."
			flow={last ? { method: last.method, path: last.path, body: last.body, status: last.status } : { ...EXAMPLE, example: true }}
			routes={[
				{
					method: 'POST',
					path: '/api/shorturl/new',
					does: 'Checks that the host name resolves, stores the URL and answers with its short number. Form field: url.',
					example: 'url=https://www.freecodecamp.org',
				},
				{
					method: 'GET',
					path: '/api/shorturl/:shorturl',
					does: 'Redirects to the stored URL, or answers 404 with {"url":"Url not found"}.',
					example: '/api/shorturl/1',
				},
			]}
			work={
				<>
					<form
						id="shorten-form"
						className="ps-be-form"
						onSubmit={e => {
							e.preventDefault();
							void shorten(url.trim());
						}}
					>
						<Field
							id="url_input"
							label="Address to shorten"
							hint="A full address starting with http:// or https://"
							error={invalid ? 'That address can’t be shortened: use a full address starting with http:// or https:// whose host exists.' : undefined}
						>
							{p => (
								<TextInput
									{...p}
									name="url"
									type="text"
									inputMode="url"
									mono
									autoComplete="off"
									spellCheck={false}
									value={url}
									onChange={e => setUrl(e.target.value)}
								/>
							)}
						</Field>
						<div className="ps-be-form__row">
							<PressButton type="submit" variant="primary" busy={last?.pending}>
								Shorten
							</PressButton>
						</div>
					</form>
					<ExampleChips
						examples={['https://www.freecodecamp.org', 'https://example.com', 'https://nonexistent-host-zzz.invalid/', 'not a url']}
						onPick={value => {
							setUrl(value);
							void shorten(value);
						}}
					/>
				</>
			}
			result={
				<>
					{latest ? (
						<Plate link={latest} flips={created.length} />
					) : (
						<div className="us-plate-wrap">
							<div className="us-plate us-plate--blank" aria-hidden="true">
								<span className="us-plate__word">Platform</span>
								<span className="us-plate__number">–</span>
							</div>
							<p className="ps-be-note">Shorten an address and it gets the next platform number.</p>
						</div>
					)}
					<RequestTicket {...ticketProps(last, EXAMPLE)} />
				</>
			}
			below={
				<section className="ps-be-section" aria-labelledby="us-links-title">
					<div className="ps-be-section__head">
						<h2 className="ps-be-section__title" id="us-links-title">
							Your short links
						</h2>
						<p className="ps-be-note">Made in this visit, newest first. The links themselves stay in this browser’s database.</p>
					</div>
					{created.length === 0 ? (
						<p className="us-empty">No short links yet.</p>
					) : (
						<ul id="short-urls" className="us-links">
							{created.map(c => (
								<li key={c.short_url} className="us-links__item">
									<span className="us-links__number" aria-hidden="true">
										{c.short_url}
									</span>
									<a href={shortHref(c.short_url)} onClick={e => void visit(c.short_url, e)} className="us-links__link">
										/api/shorturl/{c.short_url}
									</a>
									<span className="us-links__to">
										<span className="ps-visually-hidden">redirects to </span>
										{c.original_url}
									</span>
								</li>
							))}
						</ul>
					)}
				</section>
			}
		/>
	);
}
