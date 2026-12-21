import { useEffect, useRef, useState } from 'react';
import { BackendPage, ticketProps, useApi } from '../../../site/backend-page/BackendPage';
import { PressButton, RequestTicket } from '../../../site/kit';
import { useSound } from '../../../site/sound';
import { USE_NODE } from '../../../backend/client';
import { useT } from '../../../site/i18n';
import { messages } from './i18n';
import { guessFromBrowser } from './src/simulated-ip';
import './src/ui/header-parser.css';

const SLUG = 'request-header-parser-microservice';
const EXAMPLE = { method: 'GET' as const, path: '/api/whoami' };

interface WhoAmI {
	ipaddress: string;
	language?: string;
	software?: string;
}

function regionName(locale: string, code: string, fallback: string) {
	try {
		return new Intl.DisplayNames(locale, { type: 'region' }).of(code) ?? fallback;
	} catch {
		return fallback;
	}
}

/** 17 Request Header Parser: the luggage tag. */
export default function RequestHeaderParser() {
	const { last, call } = useApi(SLUG);
	const [who, setWho] = useState<WhoAmI>();
	const [swings, setSwings] = useState(0);
	const { play } = useSound();
	const { t, rich, locale } = useT(messages);

	const run = async (sound: boolean) => {
		const res = await call<WhoAmI>('GET', '/api/whoami');
		if (!res.ok) return;
		setWho(res.body);
		setSwings(n => n + 1);
		if (sound) play('stamp');
	};

	const started = useRef(false);
	useEffect(() => {
		if (started.current) return;
		started.current = true;
		void run(false);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const simulated = !USE_NODE;
	const guess = simulated ? guessFromBrowser() : undefined;

	const country = guess ? (guess.code ? regionName(locale, guess.code, guess.country) : t('tag.unknown')) : '';

	return (
		<BackendPage
			slug={SLUG}
			consoleTitle={t('consoleTitle')}
			flow={last ? { method: last.method, path: last.path, status: last.status } : { ...EXAMPLE, example: true }}
			routes={[
				{
					method: 'GET',
					path: '/api/whoami',
					does: t('does'),
					example: '/api/whoami',
				},
			]}
			work={
				<>
					<p className="ps-be-note">{t('intro')}</p>
					<div className="ps-be-form__row">
						<PressButton variant="primary" busy={last?.pending} onClick={() => void run(true)}>
							{t('ask')}
						</PressButton>
					</div>
					{simulated ? (
						<p className="ps-be-note">{rich('simulated', { strong: c => <strong>{c}</strong> })}</p>
					) : (
						<p className="ps-be-note">{t('real')}</p>
					)}
				</>
			}
			result={
				<>
					<div className="hp-hook">
						<article
							key={swings}
							className="hp-tag"
							data-swing={swings > 1 || undefined}
							id="whoami-result"
							aria-label={t('tag.label')}
						>
							<div className="hp-tag__edge">
								<div className="hp-tag__face">
									<span className="hp-tag__hole" aria-hidden="true" />
									<dl className="hp-tag__lines">
								<div className="hp-tag__line">
									<dt>{t('tag.ip')}</dt>
									<dd>
										{who?.ipaddress ?? '…'}
										{who && guess && (
											<span className="hp-tag__guess">
												{/* A no-break space keeps the dot with the country when the line wraps. */}
												{' ·\u00a0'}
												{country}
												{guess.code ? ` ${t('tag.guessed')}` : ''}
											</span>
										)}
									</dd>
								</div>
								<div className="hp-tag__line">
									<dt>{t('tag.language')}</dt>
									<dd>{who?.language ?? '…'}</dd>
								</div>
								<div className="hp-tag__line">
									<dt>{t('tag.software')}</dt>
									<dd className="hp-tag__ua">{who?.software ?? '…'}</dd>
								</div>
									</dl>
								</div>
							</div>
						</article>
					</div>
					<RequestTicket {...ticketProps(last, EXAMPLE)} />
				</>
			}
		/>
	);
}
