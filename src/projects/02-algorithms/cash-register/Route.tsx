import { useState, type ReactNode } from 'react';
import { AlgorithmPage } from '../../../site/AlgorithmPage';
import { ExampleChips, Field, JsonView, PressButton, StatusLamp, TextInput, type LampState } from '../../../site/kit';
import { Sprite } from '../../../site/art/Sprite';
import type { PixelArt } from '../../../site/art/palette';
import { useSound } from '../../../site/sound';
import { checkCashRegister, type CashInDrawer, type ChangeResult } from './cashRegister';
import { copperCoin, note, silverCoin } from './art';
import './till.css';

interface Unit {
	key: string;
	name: string;
	value: number;
	art: PixelArt;
	kind: 'coin' | 'note';
}
const UNITS: Unit[] = [
	{ key: 'PENNY', name: 'Penny', value: 0.01, art: copperCoin, kind: 'coin' },
	{ key: 'NICKEL', name: 'Nickel', value: 0.05, art: silverCoin, kind: 'coin' },
	{ key: 'DIME', name: 'Dime', value: 0.1, art: silverCoin, kind: 'coin' },
	{ key: 'QUARTER', name: 'Quarter', value: 0.25, art: silverCoin, kind: 'coin' },
	{ key: 'ONE', name: 'One dollar', value: 1, art: note, kind: 'note' },
	{ key: 'FIVE', name: 'Five dollars', value: 5, art: note, kind: 'note' },
	{ key: 'TEN', name: 'Ten dollars', value: 10, art: note, kind: 'note' },
	{ key: 'TWENTY', name: 'Twenty dollars', value: 20, art: note, kind: 'note' },
	{ key: 'ONE HUNDRED', name: 'One hundred dollars', value: 100, art: note, kind: 'note' },
];
const FULL = ['1.01', '2.05', '3.1', '4.25', '90', '55', '20', '60', '100'];
const only = (penny: string, one = '0') => [penny, '0', '0', '0', one, '0', '0', '0', '0'];

const PRESETS: Record<string, { price: string; cash: string; drawer: string[] }> = {
	'19.50 paid with 20': { price: '19.50', cash: '20', drawer: FULL },
	'3.26 paid with 100': { price: '3.26', cash: '100', drawer: FULL },
	'Not enough change': { price: '19.50', cash: '20', drawer: only('0.01') },
	'Exactly the drawer': { price: '19.50', cash: '20', drawer: only('0.5') },
};

const money = (n: number) => `$${n.toFixed(2)}`;
const MONEY = /^\d+(\.\d{1,2})?$/;

type Outcome = { kind: 'result'; result: ChangeResult } | { kind: 'exact' };

const lampFor: Record<string, LampState> = { OPEN: 'ok', CLOSED: 'warn', INSUFFICIENT_FUNDS: 'error' };

/** 05 Cash Register: the ticket-office till. */
export default function CashRegister() {
	const [price, setPrice] = useState('19.50');
	const [cash, setCash] = useState('20');
	const [drawer, setDrawer] = useState(FULL);
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [outcome, setOutcome] = useState<Outcome | null>(null);
	const [rings, setRings] = useState(0);
	const { play } = useSound();

	// A result belongs to the inputs it was rung up with; editing any of them clears it.
	const edit = (apply: () => void) => {
		apply();
		setOutcome(null);
	};

	const ringUp = (p = price, c = cash, d = drawer) => {
		const next: Record<string, string> = {};
		if (!MONEY.test(p.trim())) next.price = 'Enter the price in dollars, e.g. 19.50';
		if (!MONEY.test(c.trim())) next.cash = 'Enter the cash in dollars, e.g. 20';
		d.forEach((v, i) => {
			if (!MONEY.test(v.trim())) next[`cid-${i}`] = 'Dollars, e.g. 1.25';
		});
		if (!next.price && !next.cash && Number(c) < Number(p)) next.cash = 'Cash must cover the price';
		setErrors(next);
		setRings(n => n + 1);
		if (Object.keys(next).length) {
			setOutcome(null);
			return;
		}
		if (Number(c) === Number(p)) {
			setOutcome({ kind: 'exact' });
			play('tap');
			return;
		}
		const cid = UNITS.map((u, i) => [u.key, Number(d[i])]) as CashInDrawer;
		const result = checkCashRegister(Number(p), Number(c), cid);
		setOutcome({ kind: 'result', result });
		play(result.status === 'INSUFFICIENT_FUNDS' ? 'tap' : 'till');
	};

	const result = outcome?.kind === 'result' ? outcome.result : null;
	const tray = result
		? result.change
				.map(([key, amount]) => ({ unit: UNITS.find(u => u.key === key)!, amount }))
				.filter(t => t.unit && t.amount > 0)
				.sort((a, b) => b.unit.value - a.unit.value)
		: [];
	const total = tray.reduce((sum, t) => sum + t.amount, 0);
	const open = result !== null && result.status !== 'INSUFFICIENT_FUNDS';

	let readout: ReactNode;
	if (!outcome) readout = <StatusLamp state="idle">Ring up a sale to see the change</StatusLamp>;
	else if (outcome.kind === 'exact') readout = <StatusLamp state="ok">No change due: the customer paid the exact price</StatusLamp>;
	else
		readout = (
			<StatusLamp state={lampFor[outcome.result.status] ?? 'warn'}>
				<span className="cr-status">{outcome.result.status || '(empty status)'}</span>
			</StatusLamp>
		);

	return (
		<AlgorithmPage
			slug="cash-register"
			object="The ticket-office till"
			signature="checkCashRegister(price, cash, cid)"
			about={
				<>
					<p>The till works out the change for a sale from what is in its drawer.</p>
					<p>
						It returns <code>INSUFFICIENT_FUNDS</code> when the drawer can’t make the exact change, <code>CLOSED</code>{' '}
						when the change empties the drawer, and otherwise <code>OPEN</code> with the coins and notes, largest first.
					</p>
					<p>Change the drawer’s amounts to try the edge cases; the object it returns is shown in full under the tray.</p>
				</>
			}
			examples={
				<ExampleChips
					label="Presets"
					examples={Object.keys(PRESETS)}
					onPick={name => {
						const preset = PRESETS[name];
						setPrice(preset.price);
						setCash(preset.cash);
						setDrawer(preset.drawer);
						ringUp(preset.price, preset.cash, preset.drawer);
					}}
				/>
			}
		>
			<form
				className="ps-algo__work"
				noValidate
				onSubmit={e => {
					e.preventDefault();
					ringUp();
				}}
			>
				<div className="cr-sale">
					<Field label="Price" hint="Dollars" error={errors.price} id="price">
						{p => <TextInput {...p} mono inputMode="decimal" autoComplete="off" value={price} onChange={e => edit(() => setPrice(e.target.value))} />}
					</Field>
					<Field label="Cash given" hint="Dollars" error={errors.cash} id="cash">
						{p => <TextInput {...p} mono inputMode="decimal" autoComplete="off" value={cash} onChange={e => edit(() => setCash(e.target.value))} />}
					</Field>
				</div>
				<div className="ps-algo__actions">
					<PressButton id="purchase-btn" type="submit" variant="primary">
						Ring up
					</PressButton>
				</div>
				<fieldset className="cr-drawer">
					<legend className="cr-drawer__legend">Cash in drawer</legend>
					<p className="ps-algo__note">The value of each compartment in dollars.</p>
					<div className="cr-drawer__grid">
						{UNITS.map((u, i) => {
							const amount = Number(drawer[i]);
							const count = amount / u.value;
							const whole = Math.abs(count - Math.round(count)) < 1e-6;
							return (
								<Field
									key={u.key}
									id={`cid-${i}`}
									label={u.name}
									error={errors[`cid-${i}`]}
									hint={
										Number.isFinite(count) && drawer[i].trim() !== ''
											? whole
												? `${Math.round(count)} ${u.kind === 'coin' ? (Math.round(count) === 1 ? 'coin' : 'coins') : Math.round(count) === 1 ? 'note' : 'notes'}`
												: `Not a whole number of ${u.kind}s`
											: undefined
									}
									className="cr-compartment"
								>
									{p => (
										<TextInput
											{...p}
											mono
											inputMode="decimal"
											autoComplete="off"
											value={drawer[i]}
											onChange={e => {
												const value = e.target.value;
												edit(() => setDrawer(d => d.map((v, j) => (j === i ? value : v))));
											}}
										/>
									)}
								</Field>
							);
						})}
					</div>
				</fieldset>
			</form>
			<div className="ps-algo__result">
				<div className="cr-till" id="change-due" aria-live="polite" aria-atomic="true">
					<div className="cr-till__head">
						<span className="cr-till__flag" aria-hidden="true">
							{outcome ? money(result ? total : 0) : '$-.--'}
						</span>
						<div className="cr-till__status">{readout}</div>
					</div>
					<div key={rings} className={`cr-till__drawer ${open ? 'is-open' : ''}`}>
						<h3 className="cr-till__title">Change</h3>
						{tray.length > 0 ? (
							<ul className="cr-tray">
								{tray.map(({ unit, amount }) => {
									const count = Math.round(amount / unit.value);
									return (
										<li key={unit.key} className="cr-tray__item">
											<span className="cr-tray__art" aria-hidden="true">
												{Array.from({ length: Math.min(count, unit.kind === 'coin' ? 4 : 3) }, (_, i) => (
													<Sprite key={i} art={unit.art} scale={3} />
												))}
											</span>
											<span className="cr-tray__name">
												{unit.name} <span className="cr-tray__count">× {count}</span>
											</span>
											<span className="cr-tray__amount">{money(amount)}</span>
										</li>
									);
								})}
								<li className="cr-tray__item cr-tray__total">
									<span className="cr-tray__name">Total</span>
									<span className="cr-tray__amount">{money(total)}</span>
								</li>
							</ul>
						) : (
							<p className="cr-tray__empty">
								{result?.status === 'INSUFFICIENT_FUNDS'
									? 'The drawer can’t make this change exactly.'
									: outcome?.kind === 'exact'
										? 'Nothing to hand back.'
										: 'Empty'}
							</p>
						)}
					</div>
				</div>
				{result && (
					<details className="cr-json">
						<summary>The object checkCashRegister returned</summary>
						<JsonView value={result} label="Returned object" />
					</details>
				)}
			</div>
		</AlgorithmPage>
	);
}
