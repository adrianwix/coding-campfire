import { useState, type CSSProperties } from 'react';
import { AlgorithmPage } from '../../../site/AlgorithmPage';
import { ExampleChips, Field, PressButton, TextInput } from '../../../site/kit';
import { useSound } from '../../../site/sound';
import { useT } from '../../../site/i18n';
import { convertToRoman } from './romanNumeralConverter';
import { messages } from './i18n';
import './milestone.css';

const EXAMPLES = ['2', '4', '9', '29', '44', '649', '1994', '3999'];
const MIN = 1;
const MAX = 3999;

/** The parts the numeral is built from, largest first (the same table convertToRoman walks). */
const TABLE: [string, number][] = [
	['M', 1000], ['CM', 900], ['D', 500], ['CD', 400], ['C', 100], ['XC', 90],
	['L', 50], ['XL', 40], ['X', 10], ['IX', 9], ['V', 5], ['IV', 4], ['I', 1],
];
function breakdown(num: number): [string, number][] {
	const parts: [string, number][] = [];
	for (const [symbol, value] of TABLE) {
		while (num >= value) {
			parts.push([symbol, value]);
			num -= value;
		}
	}
	return parts;
}

type Parsed = { num: number } | { error: 'base' | 'nan' | 'fraction' | 'small' | 'large'; text: string; num?: number };

/** A whole number from 1 to 3999, or the reason it isn't one. */
export function parseNumber(raw: string): Parsed {
	const text = raw.trim();
	if (text === '') return { error: 'base', text };
	const num = Number(text);
	if (!Number.isFinite(num)) return { error: 'nan', text };
	if (!Number.isInteger(num)) return { error: 'fraction', text };
	if (num < MIN) return { error: 'small', text, num };
	if (num > MAX) return { error: 'large', text, num };
	return { num };
}

/** 02 Roman Numeral Converter: the trackside milestone. */
export default function RomanNumeralConverter() {
	const [value, setValue] = useState('1994');
	const [carves, setCarves] = useState(0);
	const { play } = useSound();
	const { t, format } = useT(messages);
	const parsed = parseNumber(value);
	const error =
		'error' in parsed
			? t(`error.${parsed.error}`, { text: parsed.text, num: parsed.num === undefined ? '' : format.number(parsed.num) })
			: undefined;
	const num = 'error' in parsed ? null : parsed.num;
	const numeral = num === null ? '' : convertToRoman(num);
	const parts = num === null ? [] : breakdown(num);

	const set = (next: number | string, cue = true) => {
		setValue(String(next));
		setCarves(n => n + 1);
		if (cue) play('chisel');
	};
	const step = (by: number) => set(Math.min(MAX, Math.max(MIN, (num ?? (by > 0 ? 0 : MAX + 1)) + by)));

	return (
		<AlgorithmPage
			slug="roman-numeral-converter"
			object={t('object')}
			signature="convertToRoman(num)"
			about={
				<>
					<p>{t('about.what')}</p>
					<p>{t('about.how')}</p>
					<p>{t('about.tiles')}</p>
				</>
			}
			examples={<ExampleChips examples={EXAMPLES} onPick={v => set(v)} />}
		>
			<form
				className="ps-algo__work"
				onSubmit={e => {
					e.preventDefault();
					setCarves(n => n + 1);
				}}
			>
				<Field label={t('field.label')} hint={t('field.hint')} error={error} id="number">
					{p => (
						<div className="rn-stepper">
							<button type="button" className="rn-step" onClick={() => step(-1)} aria-label={t('less')} disabled={num === MIN}>
								<span aria-hidden="true" className="rn-step__minus" />
							</button>
							<TextInput
								{...p}
								mono
								inputMode="numeric"
								autoComplete="off"
								value={value}
								onChange={e => setValue(e.target.value)}
								onKeyDown={e => {
									if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
										e.preventDefault();
										step(e.key === 'ArrowUp' ? 1 : -1);
									}
								}}
							/>
							<button type="button" className="rn-step" onClick={() => step(1)} aria-label={t('more')} disabled={num === MAX}>
								<span aria-hidden="true" className="rn-step__plus" />
							</button>
						</div>
					)}
				</Field>
				<div className="ps-algo__actions">
					<PressButton id="convert-btn" type="submit" variant="primary">
						{t('convert')}
					</PressButton>
				</div>
			</form>
			<div className="ps-algo__result">
				<div className={`rn-stone ${num === null ? 'is-invalid' : ''}`}>
					<div className="rn-stone__face">
						<p className="rn-stone__label">{num === null ? t('stone.none') : t('stone.label', { num: format.number(num) })}</p>
						<div aria-live="polite" aria-atomic="true">
							<p id="output" className="rn-numeral" style={{ '--len': Math.max(4, numeral.length) } as CSSProperties}>
								{numeral || <span aria-hidden="true">?</span>}
								{!numeral && <span className="ps-visually-hidden">{t('stone.noNumeral', { reason: error ?? '' })}</span>}
							</p>
						</div>
						{numeral && (
							<span key={`${numeral}|${carves}`} className="rn-dust" aria-hidden="true">
								<i />
								<i />
								<i />
							</span>
						)}
					</div>
					<div className="rn-base" aria-hidden="true" />
				</div>
				{parts.length > 0 && (
					<ol className="rn-parts" aria-label={t('parts')}>
						{parts.map(([symbol, v], i) => (
							<li key={i} className="rn-part">
								<span className="rn-part__symbol">{symbol}</span>
								<span className="rn-part__value">{v}</span>
							</li>
						))}
					</ol>
				)}
			</div>
		</AlgorithmPage>
	);
}
