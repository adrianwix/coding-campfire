import { useEffect, useRef, useState } from 'react';
import { BackendPage, ticketProps, useApi } from '../../../site/backend-page/BackendPage';
import { PressButton, RequestTicket } from '../../../site/kit';
import { useSound } from '../../../site/sound';
import { USE_NODE } from '../../../backend/client';
import { guessFromBrowser } from './src/simulated-ip';
import './src/ui/header-parser.css';

const SLUG = 'request-header-parser-microservice';
const EXAMPLE = { method: 'GET' as const, path: '/api/whoami' };

interface WhoAmI {
	ipaddress: string;
	language?: string;
	software?: string;
}

/** 17 Request Header Parser: the luggage tag. */
export default function RequestHeaderParser() {
	const { last, call } = useApi(SLUG);
	const [who, setWho] = useState<WhoAmI>();
	const [swings, setSwings] = useState(0);
	const { play } = useSound();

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

	return (
		<BackendPage
			slug={SLUG}
			consoleTitle="Luggage tag"
			flow={last ? { method: last.method, path: last.path, status: last.status } : { ...EXAMPLE, example: true }}
			routes={[
				{
					method: 'GET',
					path: '/api/whoami',
					does: 'Answers with the IP address, preferred languages (Accept-Language) and software (User-Agent) of whoever asks.',
					example: '/api/whoami',
				},
			]}
			work={
				<>
					<p className="ps-be-note">
						Every request carries a label: who sent it, in which languages they read, and with what software. Ask the
						service to read yours.
					</p>
					<div className="ps-be-form__row">
						<PressButton variant="primary" busy={last?.pending} onClick={() => void run(true)}>
							Who am I?
						</PressButton>
					</div>
					{simulated ? (
						<p className="ps-be-note">
							<strong>Simulated.</strong> A browser can’t see its own public IP address, so this backend, running in your
							browser, makes one up. The country is a guess from your browser’s language and time zone; nothing is looked
							up or sent anywhere.
						</p>
					) : (
						<p className="ps-be-note">This is the real address the Node server sees for your request.</p>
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
							aria-label="Luggage tag"
						>
							<div className="hp-tag__edge">
								<div className="hp-tag__face">
									<span className="hp-tag__hole" aria-hidden="true" />
									<dl className="hp-tag__lines">
								<div className="hp-tag__line">
									<dt>IP address</dt>
									<dd>
										{who?.ipaddress ?? '…'}
										{who && guess && (
											<span className="hp-tag__guess">
												{/* A no-break space keeps the dot with the country when the line wraps. */}
												{' ·\u00a0'}
												{guess.country}
												{guess.code ? ' (guessed)' : ''}
											</span>
										)}
									</dd>
								</div>
								<div className="hp-tag__line">
									<dt>Language</dt>
									<dd>{who?.language ?? '…'}</dd>
								</div>
								<div className="hp-tag__line">
									<dt>Software</dt>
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
