import { useState, type CSSProperties } from 'react';
import { AlgorithmPage } from '../../../site/AlgorithmPage';
import { ExampleChips, Field, PressButton, TextInput } from '../../../site/kit';
import { useSound } from '../../../site/sound';
import { convertToRoman } from './romanNumeralConverter';
import './milestone.css';

const EXAMPLES = ['2', '4', '9', '29', '44', '649', '1994', '3999'];
const MIN = 1;
const MAX = 3999;
const BASE = 'Enter a whole number from 1 to 3999';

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

/** A whole number from 1 to 3999, or the reason it isn't one. */
export function parseNumber(raw: string): { num: number } | { error: string } {
	const text = raw.trim();
	if (text === '') return { error: BASE };
	const num = Number(text);
	if (!Number.isFinite(num)) return { error: `${BASE}: “${text}” isn’t a number.` };
	if (!Number.isInteger(num)) return { error: `${BASE}: ${text} isn’t a whole number.` };
	if (num < MIN) return { error: `${BASE}: ${num} is too small.` };
	if (num > MAX) return { error: `${BASE}: ${num} is too large.` };
	return { num };
}

/** 02 Roman Numeral Converter: the trackside milestone. */
export default function RomanNumeralConverter() {
	const [value, setValue] = useState('1994');
	const [carves, setCarves] = useState(0);
	const { play } = useSound();
	const parsed = parseNumber(value);
	const num = 'num' in parsed ? parsed.num : null;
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
			object="The milestone"
			signature="convertToRoman(num)"
			about={
				<>
					<p>Roman numerals write a number as a sum of letters, largest first.</p>
					<p>
						The function walks a table from M (1000) down to I (1), taking each value as often as it still fits;
						the pairs CM, CD, XC, XL, IX and IV are in the table so 4 becomes IV, not IIII.
					</p>
					<p>The tiles under the numeral are those steps, in order.</p>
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
				<Field label="Number" hint="Whole numbers from 1 to 3999. Arrow keys step by one." error={'error' in parsed ? parsed.error : undefined} id="number">
					{p => (
						<div className="rn-stepper">
							<button type="button" className="rn-step" onClick={() => step(-1)} aria-label="One less" disabled={num === MIN}>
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
							<button type="button" className="rn-step" onClick={() => step(1)} aria-label="One more" disabled={num === MAX}>
								<span aria-hidden="true" className="rn-step__plus" />
							</button>
						</div>
					)}
				</Field>
				<div className="ps-algo__actions">
					<PressButton id="convert-btn" type="submit" variant="primary">
						Convert
					</PressButton>
				</div>
			</form>
			<div className="ps-algo__result">
				<div className={`rn-stone ${num === null ? 'is-invalid' : ''}`}>
					<div className="rn-stone__face">
						<p className="rn-stone__label">{num === null ? 'Nothing carved yet' : `${num} in Roman numerals`}</p>
						<div aria-live="polite" aria-atomic="true">
							<p id="output" className="rn-numeral" style={{ '--len': Math.max(4, numeral.length) } as CSSProperties}>
								{numeral || <span aria-hidden="true">?</span>}
								{!numeral && <span className="ps-visually-hidden">No numeral: {'error' in parsed ? parsed.error : ''}</span>}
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
					<ol className="rn-parts" aria-label="How it adds up">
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
