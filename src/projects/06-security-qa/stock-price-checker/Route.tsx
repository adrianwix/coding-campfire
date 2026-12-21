import { useState, type FormEvent } from 'react';
import { BackendPage, ticketProps, useApi } from '../../../site/backend-page/BackendPage';
import { ExampleChips, Field, PressButton, RequestTicket, SourceTag, StatusLamp, TextInput } from '../../../site/kit';
import { useSound } from '../../../site/sound';
import './src/ui/stock.css';

const SLUG = 'stock-price-checker';
const EXAMPLE = { method: 'GET' as const, path: '/api/stock-prices?stock=GOOG' };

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
	{ stock: 'GOOG', close: '1188.3850', at: '2018-09-28 12:55' },
	{ stock: 'MSFT', close: '114.2150', at: '2018-09-28 13:00' },
];

interface Row {
	stock: string;
	price?: string;
	likes?: number;
}

const priceText = (p: StockData['price']) => (typeof p === 'number' ? p.toFixed(2) : p['4. close']);

/** 24 Stock Price Checker: the ticker departure board. */
export default function StockPriceChecker() {
	const { last, call } = useApi(SLUG);
	const { play } = useSound();
	const [rows, setRows] = useState<Row[]>([]);
	const [failure, setFailure] = useState<string | null>(null);
	const [flips, setFlips] = useState(0);
	const [sample, setSample] = useState(false);
	const [one, setOne] = useState('GOOG');

	const ask = async (stocks: string[], like: boolean) => {
		const q = new URLSearchParams();
		stocks.forEach(s => q.append('stock', s));
		if (like) q.set('like', 'true');
		const res = await call<Answer>('GET', `/api/stock-prices?${q}`);
		if (res.status === 0) return;
		setFlips(n => n + 1);
		play('flap');
		const body = res.body;
		if (body && typeof body === 'object' && 'stockData' in body) {
			const list = Array.isArray(body.stockData) ? body.stockData : [body.stockData];
			setRows(list.map(d => ({ stock: d.stock, price: priceText(d.price), likes: d.likes })));
			setFailure(null);
		} else {
			setRows(stocks.map(s => ({ stock: s })));
			setFailure(body && typeof body === 'object' && 'error' in body ? body.error : String(body));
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

	return (
		<BackendPage
			slug={SLUG}
			consoleTitle="Ticker board"
			data
			onReset={() => setRows([])}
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
								<TextInput {...p} name="stock" mono required autoComplete="off" spellCheck={false} value={one} onChange={e => setOne(e.target.value.toUpperCase())} />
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
					<form id="testForm" className="ps-be-form sp-compare" onSubmit={submit}>
						<fieldset className="sp-fieldset">
							<legend className="ps-k-field__label">Compare two symbols</legend>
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
					<ExampleChips
						examples={['GOOG', 'MSFT', 'AAPL']}
						onPick={value => {
							setOne(value);
							void ask([value], false);
						}}
					/>
				</>
			}
			result={
				<>
					<section className="sp-board" aria-labelledby="sp-board-title">
						<h3 className="sp-board__title" id="sp-board-title">
							Prices
						</h3>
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
										</tr>
									</thead>
									<tbody key={flips} className="sp-board__rows">
										{rows.map(r => (
											<tr key={r.stock}>
												<th scope="row">{r.stock.toUpperCase()}</th>
												<td className={`is-num ${r.price ? '' : 'is-none'}`}>{r.price ? `$${r.price}` : 'No price'}</td>
												<td className="is-num">{r.likes ?? '–'}</td>
											</tr>
										))}
									</tbody>
								</table>
							)}
						</div>
					</section>
					{failure && (
						<div className="sp-outage" role="status">
							<StatusLamp state="warn">Price source unavailable</StatusLamp>
							<p>
								freeCodeCamp’s quote proxy didn’t give a price: it answered <q>{failure}</q>, so the service answered with
								an error instead of <code>stockData</code>. If a well-known symbol such as GOOG gets the same answer, the price
								source is down, not your symbol wrong. Your like, if you sent one, was still counted.
							</p>
							{!sample ? (
								<PressButton variant="quiet" onClick={() => setSample(true)}>
									Show the recorded sample instead
								</PressButton>
							) : (
								<div className="sp-sample">
									<SourceTag source="example">Sample data, not a live price</SourceTag>
									<table className="sp-sample__table">
										<caption>Closing prices recorded in this project’s test fixture</caption>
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
							)}
						</div>
					)}
					<RequestTicket {...ticketProps(last, EXAMPLE)} />
				</>
			}
		/>
	);
}
