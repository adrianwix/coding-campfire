import { useRef, useState, type FormEvent } from 'react';
import { BackendPage, ticketProps, useApi } from '../../../site/backend-page/BackendPage';
import { ExampleChips, Field, PressButton, RequestTicket, SourceTag, StatusLamp, TextInput } from '../../../site/kit';
import { useSound } from '../../../site/sound';
import { useT } from '../../../site/i18n';
import { messages } from './i18n';
import { fetchLivePrice } from './src/core';
import './src/ui/stock.css';

const SLUG = 'stock-price-checker';
const EXAMPLE = { method: 'GET' as const, path: '/api/stock-prices?stock=GOOG' };
/** A symbol the proxy has always known: if it has no price for this one, the proxy is down. */
const CONTROL = 'GOOG';

interface StockData {
	stock: string;
	price: number | Record<string, string>;
	likes: number;
}
type Answer = { stockData: StockData | StockData[] } | { error: string };

/**
 * The 5-minute closes recorded in this project's test fixture (src/routes/fakeResponse.json), 28 September
 * 2018, US/Eastern. Shown only on request and only labeled as a sample, never as a live price.
 */
const SAMPLE = [
	{ stock: 'GOOG', close: 1188.385, at: Date.UTC(2018, 8, 28, 12, 55) },
	{ stock: 'MSFT', close: 114.215, at: Date.UTC(2018, 8, 28, 13, 0) },
];

/** What a direct look at freeCodeCamp's quote proxy found for one symbol. */
type Probe = 'ok' | 'unknown' | 'unreachable';

async function probe(symbol: string): Promise<Probe> {
	try {
		await fetchLivePrice(symbol);
		return 'ok';
	} catch (err) {
		// fetch rejects with a TypeError when the network or CORS stops it; anything else is the proxy's answer.
		return err instanceof TypeError ? 'unreachable' : 'unknown';
	}
}

/** Why there was no price: the feed is down or unreachable, or the feed works and a symbol is unknown. */
type Diagnosis =
	| { kind: 'checking' }
	| { kind: 'down' | 'unreachable'; answer: string }
	| { kind: 'symbol'; answer: string; unknown: string[] };

interface Row {
	stock: string;
	price?: number;
	likes?: number;
	/** Likes minus the other stock's, when comparing two. */
	rel?: number;
	/** Why there's no price, shown in the price cell. */
	missing?: { key: 'noPrice' | 'notAnswered' | 'checking' } | { answer: string };
}

const priceOf = (p: StockData['price']) => (typeof p === 'number' ? p : Number(p['4. close']));

/** 24 Stock Price Checker: the ticker departure board. */
export default function StockPriceChecker() {
	const { t, rich, format } = useT(messages);
	const money = (n: number, digits = 2) => `$${format.number(n, { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
	const signed = (n: number) => (n > 0 ? `+${format.number(n)}` : n < 0 ? `−${format.number(-n)}` : format.number(0));
	const { last, call } = useApi(SLUG);
	const { play } = useSound();
	const [rows, setRows] = useState<Row[]>([]);
	const [fetchedAt, setFetchedAt] = useState<Date | null>(null);
	const [diagnosis, setDiagnosis] = useState<Diagnosis | null>(null);
	const [liked, setLiked] = useState(false);
	const [flips, setFlips] = useState(0);
	const [sample, setSample] = useState(false);
	const [one, setOne] = useState('GOOG');
	const seq = useRef(0);

	const diagnose = async (stocks: string[], answer: string, id: number) => {
		setDiagnosis({ kind: 'checking' });
		const control = await probe(CONTROL);
		if (id !== seq.current) return;
		if (control !== 'ok') {
			setDiagnosis({ kind: control === 'unknown' ? 'down' : 'unreachable', answer });
			setRows(rs => rs.map(r => ({ ...r, missing: { key: 'noPrice' as const } })));
			return;
		}
		const found = await Promise.all(stocks.map(probe));
		if (id !== seq.current) return;
		const unknown = stocks.filter((_, i) => found[i] === 'unknown').map(s => s.toUpperCase());
		setDiagnosis({ kind: 'symbol', answer, unknown });
		setRows(rs => rs.map(r => ({ ...r, missing: unknown.includes(r.stock) ? { answer } : { key: 'notAnswered' as const } })));
	};

	const ask = async (stocks: string[], like: boolean) => {
		const id = ++seq.current;
		const q = new URLSearchParams();
		stocks.forEach(s => q.append('stock', s));
		if (like) q.set('like', 'true');
		const res = await call<Answer>('GET', `/api/stock-prices?${q}`);
		if (res.status === 0 || id !== seq.current) return;
		setFlips(n => n + 1);
		setLiked(like);
		play('flap');
		const body = res.body;
		if (body && typeof body === 'object' && 'stockData' in body) {
			const list = Array.isArray(body.stockData) ? body.stockData : [body.stockData];
			setRows(
				list.map((d, i) => ({
					stock: d.stock.toUpperCase(),
					price: priceOf(d.price),
					likes: d.likes,
					rel: list.length === 2 ? d.likes - list[1 - i].likes : undefined,
				})),
			);
			setFetchedAt(new Date());
			setDiagnosis(null);
			setSample(false);
		} else {
			const answer = body && typeof body === 'object' && 'error' in body ? body.error : String(body);
			setRows(stocks.map(s => ({ stock: s.toUpperCase(), missing: { key: 'checking' as const } })));
			setFetchedAt(null);
			void diagnose(stocks, answer, id);
		}
	};

	const submit = (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		const f = new FormData(e.currentTarget);
		void ask(
			f.getAll('stock').map(s => String(s).trim()).filter(Boolean),
			f.has('like'),
		);
	};

	const comparing = rows.length === 2;
	const outage = diagnosis?.kind === 'down' || diagnosis?.kind === 'unreachable' ? diagnosis : null;
	const feed: { state: 'ok' | 'warn' | 'working'; text: string } | null =
		fetchedAt || diagnosis?.kind === 'symbol'
			? { state: 'ok', text: t('feed.live') }
			: diagnosis?.kind === 'checking'
				? { state: 'working', text: t('feed.checking') }
				: outage
					? { state: 'warn', text: t('feed.down') }
					: null;

	return (
		<BackendPage
			slug={SLUG}
			consoleTitle={t('consoleTitle')}
			data
			onReset={() => {
				seq.current++;
				setRows([]);
				setDiagnosis(null);
				setFetchedAt(null);
				setSample(false);
			}}
			note={t('note')}
			flow={last ? { method: last.method, path: last.path, status: last.status } : { ...EXAMPLE, example: true }}
			routes={[
				{
					method: 'GET',
					path: '/api/stock-prices?stock=',
					does: t('route.does'),
					example: '/api/stock-prices?stock=GOOG&stock=MSFT&like=true',
				},
			]}
			work={
				<>
					<form id="testForm2" className="ps-be-form" onSubmit={submit}>
						<Field id="sp-one" label={t('one.label')} hint={t('one.hint')}>
							{p => (
								<TextInput
									{...p}
									name="stock"
									mono
									required
									autoComplete="off"
									spellCheck={false}
									value={one}
									onChange={e => setOne(e.target.value.toUpperCase())}
								/>
							)}
						</Field>
						<div className="ps-be-form__row">
							<label className="ps-be-check">
								<input type="checkbox" name="like" value="true" /> {t('one.like')}
							</label>
							<PressButton type="submit" variant="primary" busy={last?.pending}>
								{t('one.submit')}
							</PressButton>
						</div>
					</form>
					<ExampleChips
						examples={['GOOG', 'MSFT', 'AAPL']}
						onPick={value => {
							setOne(value);
							void ask([value], false);
						}}
					/>
					<form id="testForm" className="ps-be-form sp-compare" onSubmit={submit}>
						<fieldset className="sp-fieldset">
							<legend className="sp-legend">{t('compare.legend')}</legend>
							<div className="ps-be-form__pair">
								<Field id="sp-a" label={t('compare.first')}>
									{p => <TextInput {...p} name="stock" mono required autoComplete="off" spellCheck={false} defaultValue="GOOG" />}
								</Field>
								<Field id="sp-b" label={t('compare.second')}>
									{p => <TextInput {...p} name="stock" mono required autoComplete="off" spellCheck={false} defaultValue="MSFT" />}
								</Field>
							</div>
						</fieldset>
						<div className="ps-be-form__row">
							<label className="ps-be-check">
								<input type="checkbox" name="like" value="true" /> {t('compare.like')}
							</label>
							<PressButton type="submit" busy={last?.pending}>
								{t('compare.submit')}
							</PressButton>
						</div>
					</form>
				</>
			}
			result={
				<>
					<section className="sp-board" aria-labelledby="sp-board-title">
						<div className="sp-board__head">
							<h3 className="sp-board__title" id="sp-board-title">
								{t('board.title')}
							</h3>
							{feed && <StatusLamp state={feed.state}>{feed.text}</StatusLamp>}
						</div>
						<div aria-live="polite" aria-atomic="true">
							{rows.length === 0 ? (
								<p className="sp-board__empty">{t('board.empty')}</p>
							) : (
								<table className="sp-board__table">
									<thead>
										<tr>
											<th scope="col">{t('board.stock')}</th>
											<th scope="col" className="is-num">
												{t('board.price')}
											</th>
											<th scope="col" className="is-num">
												{t('board.likes')}
											</th>
											{comparing && (
												<th scope="col" className="is-num">
													<abbr title={t('board.otherTitle')}>{t('board.versus')}</abbr>
												</th>
											)}
										</tr>
									</thead>
									<tbody key={flips} className="sp-board__rows">
										{rows.map(r => (
											<tr key={r.stock}>
												<th scope="row">{r.stock}</th>
												<td className={`is-num ${r.price !== undefined ? '' : 'is-none'}`}>{r.price !== undefined ? money(r.price) : r.missing && ('key' in r.missing ? t(`board.${r.missing.key}`) : r.missing.answer)}</td>
												<td className="is-num">{r.likes === undefined ? '–' : format.number(r.likes)}</td>
												{comparing && <td className="is-num">{r.rel === undefined ? '–' : signed(r.rel)}</td>}
											</tr>
										))}
									</tbody>
								</table>
							)}
							{fetchedAt && (
								<p className="sp-board__source">
									{t('board.source', { time: format.date(fetchedAt, { timeStyle: 'medium' }) })}
								</p>
							)}
							{diagnosis?.kind === 'symbol' && (
								<p className="sp-board__source">
									{rich('board.answered', { answer: diagnosis.answer, q: c => <q>{c}</q> })}{' '}
									{diagnosis.unknown.length > 0
										? t('board.unknown', { symbols: format.list(diagnosis.unknown, { type: 'disjunction' }) })
										: t('board.known')}
									{comparing && ` ${t('board.wholeRequest')}`}
								</p>
							)}
						</div>
					</section>
					{outage && (
						<section className="sp-notice" aria-labelledby="sp-notice-title">
							<header className="sp-notice__head">
								<span className="sp-notice__light" aria-hidden="true" />
								<h3 className="sp-notice__title" id="sp-notice-title">
									{t('notice.title')}
								</h3>
							</header>
							<div className="sp-notice__body">
								{outage.kind === 'down' ? (
									<p>{rich('notice.down', { answer: outage.answer, symbol: CONTROL, q: c => <q>{c}</q> })}</p>
								) : (
									<p>{rich('notice.unreachable', { answer: outage.answer, q: c => <q>{c}</q>, code: c => <code>{c}</code> })}</p>
								)}
								<p>{liked ? t('notice.liked') : t('notice.notLiked')}</p>
								<PressButton variant="quiet" aria-expanded={sample} aria-controls="sp-sample" onClick={() => setSample(s => !s)}>
									{sample ? t('notice.hideSample') : t('notice.showSample')}
								</PressButton>
								<div className="sp-sample" id="sp-sample" hidden={!sample}>
									<SourceTag source="example">{t('notice.sampleTag')}</SourceTag>
									<table className="sp-sample__table">
										<caption>{t('notice.caption')}</caption>
										<thead>
											<tr>
												<th scope="col">{t('board.stock')}</th>
												<th scope="col" className="is-num">
													{t('notice.close')}
												</th>
												<th scope="col">{t('notice.recorded')}</th>
											</tr>
										</thead>
										<tbody>
											{SAMPLE.map(s => (
												<tr key={s.stock}>
													<th scope="row">{s.stock}</th>
													<td className="is-num">{money(s.close, 3)}</td>
													<td>{format.date(s.at, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' })}</td>
												</tr>
											))}
										</tbody>
									</table>
								</div>
							</div>
						</section>
					)}
					<div id="jsonResult">
						<RequestTicket {...ticketProps(last, EXAMPLE)} />
					</div>
				</>
			}
		/>
	);
}
