import { useRef, useState, type FormEvent } from 'react';
import { BackendPage, ticketProps, useApi } from '../../../site/backend-page/BackendPage';
import { ExampleChips, Field, PressButton, RequestTicket, SourceTag, StatusLamp, TextInput } from '../../../site/kit';
import { useSound } from '../../../site/sound';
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
	{ stock: 'GOOG', close: '1188.385', at: '28 Sep 2018, 12:55' },
	{ stock: 'MSFT', close: '114.215', at: '28 Sep 2018, 13:00' },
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
	price?: string;
	likes?: number;
	/** Likes minus the other stock's, when comparing two. */
	rel?: number;
	/** Why there's no price, shown in the price cell. */
	missing?: string;
}

const priceText = (p: StockData['price']) => (typeof p === 'number' ? p.toFixed(2) : Number(p['4. close']).toFixed(2));
const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');
const clock = (d: Date) => d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' });

/** 24 Stock Price Checker: the ticker departure board. */
export default function StockPriceChecker() {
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
			setRows(rs => rs.map(r => ({ ...r, missing: 'No price' })));
			return;
		}
		const found = await Promise.all(stocks.map(probe));
		if (id !== seq.current) return;
		const unknown = stocks.filter((_, i) => found[i] === 'unknown').map(s => s.toUpperCase());
		setDiagnosis({ kind: 'symbol', answer, unknown });
		setRows(rs => rs.map(r => ({ ...r, missing: unknown.includes(r.stock) ? answer : 'Not answered' })));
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
					price: priceText(d.price),
					likes: d.likes,
					rel: list.length === 2 ? d.likes - list[1 - i].likes : undefined,
				})),
			);
			setFetchedAt(new Date());
			setDiagnosis(null);
			setSample(false);
		} else {
			const answer = body && typeof body === 'object' && 'error' in body ? body.error : String(body);
			setRows(stocks.map(s => ({ stock: s.toUpperCase(), missing: 'Checking…' })));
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
			? { state: 'ok', text: 'Price feed live' }
			: diagnosis?.kind === 'checking'
				? { state: 'working', text: 'Checking the feed…' }
				: outage
					? { state: 'warn', text: 'Price feed down' }
					: null;

	return (
		<BackendPage
			slug={SLUG}
			consoleTitle="Ticker board"
			data
			onReset={() => {
				seq.current++;
				setRows([]);
				setDiagnosis(null);
				setFetchedAt(null);
				setSample(false);
			}}
			note="Prices come straight from freeCodeCamp’s stock quote proxy. Likes count once per browser, not per IP address: this backend runs in your browser and can’t see an IP."
			flow={last ? { method: last.method, path: last.path, status: last.status } : { ...EXAMPLE, example: true }}
			routes={[
				{
					method: 'GET',
					path: '/api/stock-prices?stock=',
					does: 'Answers { stockData } with the stock, its latest price from the quote proxy and its likes. like=true adds this browser’s like once. Two stock parameters answer an array.',
					example: '/api/stock-prices?stock=GOOG&stock=MSFT&like=true',
				},
			]}
			work={
				<>
					<form id="testForm2" className="ps-be-form" onSubmit={submit}>
						<Field id="sp-one" label="One symbol" hint="A Nasdaq ticker, e.g. GOOG">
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
								<input type="checkbox" name="like" value="true" /> Like (one like per visitor)
							</label>
							<PressButton type="submit" variant="primary" busy={last?.pending}>
								Get price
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
							<legend className="sp-legend">Compare two symbols</legend>
							<div className="ps-be-form__pair">
								<Field id="sp-a" label="First">
									{p => <TextInput {...p} name="stock" mono required autoComplete="off" spellCheck={false} defaultValue="GOOG" />}
								</Field>
								<Field id="sp-b" label="Second">
									{p => <TextInput {...p} name="stock" mono required autoComplete="off" spellCheck={false} defaultValue="MSFT" />}
								</Field>
							</div>
						</fieldset>
						<div className="ps-be-form__row">
							<label className="ps-be-check">
								<input type="checkbox" name="like" value="true" /> Like both
							</label>
							<PressButton type="submit" busy={last?.pending}>
								Compare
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
								Prices
							</h3>
							{feed && <StatusLamp state={feed.state}>{feed.text}</StatusLamp>}
						</div>
						<div aria-live="polite" aria-atomic="true">
							{rows.length === 0 ? (
								<p className="sp-board__empty">Ask for a symbol to put it on the board.</p>
							) : (
								<table className="sp-board__table">
									<thead>
										<tr>
											<th scope="col">Stock</th>
											<th scope="col" className="is-num">
												Price
											</th>
											<th scope="col" className="is-num">
												Likes
											</th>
											{comparing && (
												<th scope="col" className="is-num">
													<abbr title="Likes compared with the other stock">± other</abbr>
												</th>
											)}
										</tr>
									</thead>
									<tbody key={flips} className="sp-board__rows">
										{rows.map(r => (
											<tr key={r.stock}>
												<th scope="row">{r.stock}</th>
												<td className={`is-num ${r.price ? '' : 'is-none'}`}>{r.price ? `$${r.price}` : r.missing}</td>
												<td className="is-num">{r.likes ?? '–'}</td>
												{comparing && <td className="is-num">{r.rel === undefined ? '–' : signed(r.rel)}</td>}
											</tr>
										))}
									</tbody>
								</table>
							)}
							{fetchedAt && (
								<p className="sp-board__source">
									Latest price from freeCodeCamp’s quote proxy, fetched at {clock(fetchedAt)}. Not a trading quote.
								</p>
							)}
							{diagnosis?.kind === 'symbol' && (
								<p className="sp-board__source">
									The service answered <q>{diagnosis.answer}</q>.{' '}
									{diagnosis.unknown.length > 0
										? `The quote proxy doesn’t know ${diagnosis.unknown.join(' or ')}.`
										: 'The quote proxy knows these symbols now, so try again.'}
									{comparing && ' When either symbol is unknown, the whole request gets no prices.'}
								</p>
							)}
						</div>
					</section>
					{outage && (
						<section className="sp-notice" aria-labelledby="sp-notice-title">
							<header className="sp-notice__head">
								<span className="sp-notice__light" aria-hidden="true" />
								<h3 className="sp-notice__title" id="sp-notice-title">
									Price source unavailable
								</h3>
							</header>
							<div className="sp-notice__body">
								{outage.kind === 'down' ? (
									<p>
										freeCodeCamp’s quote proxy is answering <q>{outage.answer}</q> for every stock. This page asked it
										directly for {CONTROL}, a symbol it has always known, and got the same answer: the price source is
										down, not your symbol. That’s outside this site, and prices come back here as soon as the proxy does.
									</p>
								) : (
									<p>
										freeCodeCamp’s quote proxy can’t be reached from this browser: you may be offline, or something is
										blocking <code>freecodecamp.rocks</code>. The service answered <q>{outage.answer}</q>.
									</p>
								)}
								<p>
									{liked
										? 'Your like still reached the database and was counted; you’ll see it with the next price.'
										: 'Likes still count: the database works, only the price is missing.'}
								</p>
								<PressButton variant="quiet" aria-expanded={sample} aria-controls="sp-sample" onClick={() => setSample(s => !s)}>
									{sample ? 'Hide the 2018 sample' : 'Show sample prices from 2018'}
								</PressButton>
								<div className="sp-sample" id="sp-sample" hidden={!sample}>
									<SourceTag source="example">Sample data, not a live price</SourceTag>
									<table className="sp-sample__table">
										<caption>Closing prices recorded in this project’s test fixture in 2018</caption>
										<thead>
											<tr>
												<th scope="col">Stock</th>
												<th scope="col" className="is-num">
													Close
												</th>
												<th scope="col">Recorded (US/Eastern)</th>
											</tr>
										</thead>
										<tbody>
											{SAMPLE.map(s => (
												<tr key={s.stock}>
													<th scope="row">{s.stock}</th>
													<td className="is-num">${s.close}</td>
													<td>{s.at}</td>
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
