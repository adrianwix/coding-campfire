import { useState, type ReactNode } from 'react';
import { useT } from '../../../site/i18n';
import { AlgorithmPage } from '../../../site/AlgorithmPage';
import { ExampleChips, Field, JsonView, PressButton, StatusLamp, TextInput, type LampState } from '../../../site/kit';
import { Sprite } from '../../../site/art/Sprite';
import type { PixelArt } from '../../../site/art/palette';
import { useSound } from '../../../site/sound';
import { checkCashRegister, type CashInDrawer, type ChangeResult } from './cashRegister';
import { copperCoin, note, silverCoin } from './art';
import { messages } from './i18n';
import './till.css';

type UnitName = 'penny' | 'nickel' | 'dime' | 'quarter' | 'one' | 'five' | 'ten' | 'twenty' | 'hundred';
interface Unit {
	key: string;
	name: UnitName;
	value: number;
	art: PixelArt;
	kind: 'coin' | 'note';
}
const UNITS: Unit[] = [
	{ key: 'PENNY', name: 'penny', value: 0.01, art: copperCoin, kind: 'coin' },
	{ key: 'NICKEL', name: 'nickel', value: 0.05, art: silverCoin, kind: 'coin' },
	{ key: 'DIME', name: 'dime', value: 0.1, art: silverCoin, kind: 'coin' },
	{ key: 'QUARTER', name: 'quarter', value: 0.25, art: silverCoin, kind: 'coin' },
	{ key: 'ONE', name: 'one', value: 1, art: note, kind: 'note' },
	{ key: 'FIVE', name: 'five', value: 5, art: note, kind: 'note' },
	{ key: 'TEN', name: 'ten', value: 10, art: note, kind: 'note' },
	{ key: 'TWENTY', name: 'twenty', value: 20, art: note, kind: 'note' },
	{ key: 'ONE HUNDRED', name: 'hundred', value: 100, art: note, kind: 'note' },
];
const FULL = ['1.01', '2.05', '3.1', '4.25', '90', '55', '20', '60', '100'];
const only = (penny: string, one = '0') => [penny, '0', '0', '0', one, '0', '0', '0', '0'];

const PRESETS: Record<string, { price: string; cash: string; drawer: string[] }> = {
	paid20: { price: '19.50', cash: '20', drawer: FULL },
	paid100: { price: '3.26', cash: '100', drawer: FULL },
	notEnough: { price: '19.50', cash: '20', drawer: only('0.01') },
	exact: { price: '19.50', cash: '20', drawer: only('0.5') },
};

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
	const { t, rich, format } = useT(messages);
	const money = (n: number) => format.number(n, { style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol' });

	// A result belongs to the inputs it was rung up with; editing any of them clears it.
	const edit = (apply: () => void) => {
		apply();
		setOutcome(null);
	};

	const ringUp = (p = price, c = cash, d = drawer) => {
		const next: Record<string, string> = {};
		if (!MONEY.test(p.trim())) next.price = t('errors.price');
		if (!MONEY.test(c.trim())) next.cash = t('errors.cash');
		d.forEach((v, i) => {
			if (!MONEY.test(v.trim())) next[`cid-${i}`] = t('errors.drawer');
		});
		if (!next.price && !next.cash && Number(c) < Number(p)) next.cash = t('errors.cover');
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

	const dec = (v: string) => format.number(Number(v), { minimumFractionDigits: v.includes('.') ? 2 : 0 });
	const presetLabel = (key: string) =>
		key === 'paid20' || key === 'paid100'
			? t('presets.paid', { price: dec(PRESETS[key].price), cash: dec(PRESETS[key].cash) })
			: t(key === 'notEnough' ? 'presets.notEnough' : 'presets.exact');

	let readout: ReactNode;
	if (!outcome) readout = <StatusLamp state="idle">{t('readout.idle')}</StatusLamp>;
	else if (outcome.kind === 'exact') readout = <StatusLamp state="ok">{t('readout.exact')}</StatusLamp>;
	else
		readout = (
			<StatusLamp state={lampFor[outcome.result.status] ?? 'warn'}>
				<span className="cr-status">{outcome.result.status || t('readout.noStatus')}</span>
			</StatusLamp>
		);

	return (
		<AlgorithmPage
			slug="cash-register"
			object={t('object')}
			signature="checkCashRegister(price, cash, cid)"
			about={
				<>
					<p>{t('about.what')}</p>
					<p>{rich('about.how', { code: c => <code>{c}</code> })}</p>
					<p>{t('about.try')}</p>
				</>
			}
			examples={
				<ExampleChips
					label={t('presets.label')}
					examples={Object.keys(PRESETS).map(value => ({ value, label: presetLabel(value) }))}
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
					<Field label={t('field.price')} hint={t('field.dollars')} error={errors.price} id="price">
						{p => <TextInput {...p} mono inputMode="decimal" autoComplete="off" value={price} onChange={e => edit(() => setPrice(e.target.value))} />}
					</Field>
					<Field label={t('field.cash')} hint={t('field.dollars')} error={errors.cash} id="cash">
						{p => <TextInput {...p} mono inputMode="decimal" autoComplete="off" value={cash} onChange={e => edit(() => setCash(e.target.value))} />}
					</Field>
				</div>
				<div className="ps-algo__actions">
					<PressButton id="purchase-btn" type="submit" variant="primary">
						{t('ringUp')}
					</PressButton>
				</div>
				<fieldset className="cr-drawer">
					<legend className="cr-drawer__legend">{t('drawer.legend')}</legend>
					<p className="ps-algo__note">{t('drawer.note')}</p>
					<div className="cr-drawer__grid">
						{UNITS.map((u, i) => {
							const amount = Number(drawer[i]);
							const count = amount / u.value;
							const whole = Math.abs(count - Math.round(count)) < 1e-6;
							return (
								<Field
									key={u.key}
									id={`cid-${i}`}
									label={t(`units.${u.name}`)}
									error={errors[`cid-${i}`]}
									hint={
										Number.isFinite(count) && drawer[i].trim() !== ''
											? whole
												? t(u.kind === 'coin' ? 'drawer.coins' : 'drawer.notes', { count: Math.round(count) })
												: t(u.kind === 'coin' ? 'drawer.wholeCoins' : 'drawer.wholeNotes')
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
						<h3 className="cr-till__title">{t('tray.title')}</h3>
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
												{t(`units.${unit.name}`)} <span className="cr-tray__count">× {format.number(count)}</span>
											</span>
											<span className="cr-tray__amount">{money(amount)}</span>
										</li>
									);
								})}
								<li className="cr-tray__item cr-tray__total">
									<span className="cr-tray__name">{t('tray.total')}</span>
									<span className="cr-tray__amount">{money(total)}</span>
								</li>
							</ul>
						) : (
							<p className="cr-tray__empty">
								{result?.status === 'INSUFFICIENT_FUNDS'
									? t('tray.insufficient')
									: outcome?.kind === 'exact'
										? t('tray.nothing')
										: t('tray.empty')}
							</p>
						)}
					</div>
				</div>
				{result && (
					<details className="cr-json">
						<summary>{t('json.summary')}</summary>
						<JsonView value={result} label={t('json.label')} />
					</details>
				)}
			</div>
		</AlgorithmPage>
	);
}
