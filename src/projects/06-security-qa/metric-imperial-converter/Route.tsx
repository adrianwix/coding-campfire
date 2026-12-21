import { useRef, useState } from 'react';
import { BackendPage, ticketProps, useApi } from '../../../site/backend-page/BackendPage';
import { ExampleChips, Field, PressButton, RequestTicket, TextInput } from '../../../site/kit';
import { useT } from '../../../site/i18n';
import { useSound } from '../../../site/sound';
import { messages } from './i18n';
import './src/ui/converter.css';

const SLUG = 'metric-imperial-converter';
const EXAMPLE = { method: 'GET' as const, path: '/api/convert?input=3.1mi' };
const UNITS = ['gal', 'L', 'lbs', 'kg', 'mi', 'km'];

interface Converted {
	initNum: number;
	initUnit: string;
	returnNum: number;
	returnUnit: string;
	string: string;
}

/** Needle angle for a value: a log scale from 0.01 (far left) to 10,000 (far right). */
function needleAngle(value: number | null): number {
	if (value === null || !Number.isFinite(value) || value <= 0) return -90;
	const t = (Math.log10(value) + 2) / 6;
	return -90 + Math.min(1, Math.max(0, t)) * 180;
}

function Dial({ value, unit }: { value: number | null; unit?: string }) {
	const { t, format } = useT(messages);
	const ticks = Array.from({ length: 13 }, (_, i) => -90 + i * 15);
	return (
		<svg className="mc-dial" viewBox="0 0 200 118" role="img" aria-label={value === null ? t('dial.rest') : t('dial.reads', { value: format.number(value), unit: unit ?? '' })}>
			<path d="M10 108 A90 90 0 0 1 190 108 Z" className="mc-dial__face" />
			{ticks.map((a, i) => {
				const r = (a * Math.PI) / 180;
				const r1 = i % 3 === 0 ? 70 : 76;
				return (
					<line
						key={a}
						x1={100 + r1 * Math.sin(r)}
						y1={108 - r1 * Math.cos(r)}
						x2={100 + 84 * Math.sin(r)}
						y2={108 - 84 * Math.cos(r)}
						className="mc-dial__tick"
					/>
				);
			})}
			{['0.1', '10', '1k'].map((label, i) => {
				const r = ((-60 + i * 60) * Math.PI) / 180;
				return (
					<text key={label} x={100 + 54 * Math.sin(r)} y={112 - 54 * Math.cos(r)} className="mc-dial__label" textAnchor="middle">
						{label}
					</text>
				);
			})}
			<g className="mc-dial__needle" style={{ transform: `rotate(${needleAngle(value)}deg)` }}>
				<line x1="100" y1="108" x2="100" y2="32" />
			</g>
			<rect x="92" y="100" width="16" height="16" className="mc-dial__hub" />
		</svg>
	);
}

/** 21 Metric-Imperial Converter: the freight platform scale. */
export default function MetricImperialConverter() {
	const { t } = useT(messages);
	const { last, call } = useApi(SLUG);
	const [input, setInput] = useState('');
	const [result, setResult] = useState<Converted | string>();
	const field = useRef<HTMLInputElement>(null);
	const { play } = useSound();

	const convert = async (value: string) => {
		const res = await call<Converted | string>('GET', `/api/convert?${new URLSearchParams({ input: value })}`);
		if (res.status === 0) return;
		setResult(res.body);
		play('tap');
	};

	const ok = result && typeof result === 'object' ? result : null;
	const error = typeof result === 'string' ? result : null;

	return (
		<BackendPage
			slug={SLUG}
			consoleTitle={t('console')}
			flow={last ? { method: last.method, path: last.path, status: last.status } : { ...EXAMPLE, example: true }}
			routes={[
				{
					method: 'GET',
					path: '/api/convert?input=',
					does: t('does'),
					example: '/api/convert?input=4gal',
				},
			]}
			work={
				<>
					<form
						id="convertForm"
						className="ps-be-form"
						onSubmit={e => {
							e.preventDefault();
							void convert(input.trim());
						}}
					>
						<Field id="convertField" label={t('field.label')} hint={t('field.hint')}>
							{p => (
								<TextInput
									{...p}
									ref={field}
									name="input"
									mono
									autoComplete="off"
									spellCheck={false}
									placeholder="3.1mi"
									value={input}
									onChange={e => setInput(e.target.value)}
								/>
							)}
						</Field>
						<div className="mc-units" role="group" aria-label={t('units.group')}>
							<span className="mc-units__label" aria-hidden="true">
								{t('units.label')}
							</span>
							{UNITS.map(u => (
								<button
									key={u}
									type="button"
									className="mc-unit"
									onClick={() => {
										setInput(v => v.replace(/[a-zA-Z]+$/, '') + u);
										field.current?.focus();
									}}
								>
									{u}
								</button>
							))}
						</div>
						<div className="ps-be-form__row">
							<PressButton id="convert" type="submit" variant="primary" busy={last?.pending}>
								{t('convert')}
							</PressButton>
						</div>
					</form>
					<ExampleChips
						examples={['4gal', '1/2km', '5.4/3lbs', 'kg', '3/7.2/4kg']}
						onPick={value => {
							setInput(value);
							void convert(value);
						}}
					/>
				</>
			}
			result={
				<>
					<div className="mc-scale">
						<Dial value={ok ? ok.returnNum : null} unit={ok?.returnUnit} />
						<div className="mc-readout" aria-live="polite">
							<p id="result" className={`mc-sentence ${error ? 'is-error' : ''}`}>
								{ok ? ok.string : (error ?? t('idle'))}
							</p>
							{ok && (
								<p className="mc-tiles">
									<span className="mc-tile">
										{ok.initNum} {ok.initUnit}
									</span>
									<span className="mc-arrow">
										<span aria-hidden="true">→</span>
										<span className="ps-visually-hidden">{t('convertsTo')}</span>
									</span>
									<span className="mc-tile mc-tile--to">
										{ok.returnNum} {ok.returnUnit}
									</span>
								</p>
							)}
						</div>
					</div>
					<div id="jsonResult">
						<RequestTicket {...ticketProps(last, EXAMPLE)} />
					</div>
				</>
			}
		/>
	);
}
