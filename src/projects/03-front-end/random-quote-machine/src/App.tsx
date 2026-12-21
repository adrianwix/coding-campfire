import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Sprite } from '../../../../site/art/Sprite';
import { artToDataUrl } from '../../../../site/art/dataUrl';
import { tigerSmall, tigerSmallBlink } from '../../../../site/art/tiger';
import { useSound } from '../../../../site/sound';
import { useT } from '../../../../site/i18n';
import { messages } from './i18n';
import { airmailTile, cancelLines, postmark, stamp, woodTile } from './art';
import type { Quote, QuotesResponse } from './types';

const QUOTES_URL =
	'https://gist.githubusercontent.com/camperbot/5a022b72e96c4c9585c32bf6a75f62d9/raw/e3c6895ce42069f0ee7e991229064f167fe8ccdc/quotes.json';

/** Pick a random quote, avoiding the current one when possible. */
function pickRandom(quotes: Quote[], current: Quote | null): Quote | null {
	const candidates = quotes.length > 1 ? quotes.filter((q) => q !== current) : quotes;
	return candidates.length ? candidates[Math.floor(Math.random() * candidates.length)] : null;
}

/** The url to post the quote on X (formerly Twitter). */
function getTwitterUrl(quote: Quote | null): string {
	if (!quote) return 'https://twitter.com/intent/tweet';
	return `https://twitter.com/intent/tweet?text=${encodeURIComponent(`"${quote.quote}" ${quote.author}`)}`;
}

type Load = 'loading' | 'ready' | 'error';

/**
 * A postcard on a wooden station counter: the quote first, then who said it, then New quote, Copy
 * and Share. Each new quote gets a postmark stamped on it once.
 */
export default function App() {
	const [quotes, setQuotes] = useState<Quote[]>([]);
	const [quote, setQuote] = useState<Quote | null>(null);
	const [load, setLoad] = useState<Load>('loading');
	const [attempt, setAttempt] = useState(0);
	const [stamps, setStamps] = useState(0);
	const [copied, setCopied] = useState<'idle' | 'done' | 'failed'>('idle');
	const [blink, setBlink] = useState(false);
	const { play } = useSound();
	const { t } = useT(messages);
	const copiedTimer = useRef<number>(undefined);

	useEffect(() => {
		const controller = new AbortController();
		setLoad('loading');
		fetch(QUOTES_URL, { signal: controller.signal })
			.then((res) => {
				if (!res.ok) throw new Error(`HTTP ${res.status}`);
				return res.json() as Promise<QuotesResponse>;
			})
			.then((data) => {
				setQuotes(data.quotes);
				setQuote(pickRandom(data.quotes, null));
				setLoad('ready');
			})
			.catch((err) => {
				if (err.name !== 'AbortError') setLoad('error');
			});
		return () => controller.abort();
	}, [attempt]);

	useEffect(() => () => window.clearTimeout(copiedTimer.current), []);

	const next = useCallback(() => {
		setQuote((q) => pickRandom(quotes, q));
		setStamps((n) => n + 1);
		setCopied('idle');
		setBlink(true);
		window.setTimeout(() => setBlink(false), 180);
		play('stamp');
	}, [quotes, play]);

	const copy = async () => {
		if (!quote) return;
		window.clearTimeout(copiedTimer.current);
		try {
			await navigator.clipboard.writeText(`“${quote.quote}” — ${quote.author}`);
			setCopied('done');
		} catch {
			setCopied('failed');
		}
		copiedTimer.current = window.setTimeout(() => setCopied('idle'), 2400);
	};

	const counter = { backgroundImage: artToDataUrl(woodTile) } as CSSProperties;
	const border = { backgroundImage: artToDataUrl(airmailTile) } as CSSProperties;

	return (
		<main className="rq">
			<div className="rq-counter" style={counter}>
				<div className="rq-spot">
					<Sprite art={blink ? tigerSmallBlink : tigerSmall} scale={4} className="rq-tiger" flip />
					<article id="quote-box" className="rq-card" style={border} aria-labelledby="rq-card-label">
						<h2 className="ps-visually-hidden" id="rq-card-label">
							{t('postcard')}
						</h2>
						<div className="rq-card__paper">
							<div className="rq-card__message" aria-live="polite" aria-atomic="true">
								{load === 'loading' && <p className="rq-status">{t('loading')}</p>}
								{load === 'error' && (
									<div className="rq-status rq-status--error" role="alert">
										<p>{t('error.message')}</p>
										<button type="button" className="rq-btn" onClick={() => setAttempt((a) => a + 1)}>
											{t('error.retry')}
										</button>
									</div>
								)}
								{/* Both stay in the page while loading: freeCodeCamp's tests look for them. */}
								<blockquote className="rq-quote" hidden={load !== 'ready'}>
									<p id="text">{quote?.quote}</p>
								</blockquote>
								<p id="author" className="rq-author" hidden={load !== 'ready'}>
									{quote?.author}
								</p>
							</div>
							<div className="rq-card__side" aria-hidden="true">
								<div className="rq-stamp">
									<Sprite art={stamp} scale={3} className="rq-stamp__art" />
									{load === 'ready' && (
										<span key={stamps} className="rq-postmark" data-new={stamps > 0 || undefined}>
											<Sprite art={cancelLines} scale={2} className="rq-postmark__lines" />
											<Sprite art={postmark} scale={2} />
										</span>
									)}
								</div>
								<span className="rq-line" />
								<span className="rq-line" />
								<span className="rq-line" />
							</div>
							<div className="rq-actions">
								<button
									type="button"
									id="new-quote"
									className="rq-btn rq-btn--primary"
									onClick={next}
									disabled={load !== 'ready'}
								>
									{t('newQuote')}
								</button>
								<button type="button" className="rq-btn" onClick={copy} disabled={load !== 'ready'}>
									{copied === 'done' ? t('copied') : t('copy')}
								</button>
								<a
									id="tweet-quote"
									className="rq-btn rq-btn--link"
									href={getTwitterUrl(quote)}
									target="_blank"
									rel="noopener noreferrer"
								>
									{t('share')}<span className="ps-visually-hidden">{t('newTab')}</span>
								</a>
								<span className="rq-copied" role="status">
									{copied === 'done' && t('copiedNote')}
									{copied === 'failed' && t('copyFailed')}
								</span>
							</div>
						</div>
					</article>
				</div>
			</div>
			<p className="rq-note">
				{t('note')}
			</p>
		</main>
	);
}
