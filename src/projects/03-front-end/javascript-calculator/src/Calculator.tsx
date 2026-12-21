import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Sprite } from '../../../../site/art/Sprite';
import { tigerSmall, tigerSmallBlink } from '../../../../site/art/tiger';
import { useSound } from '../../../../site/sound';
import { useT } from '../../../../site/i18n';
import { messages } from './i18n';
import { expression, initial, press, shown, type CalcState, type Key } from './calc';

interface KeyDef {
	key: Key;
	id: string;
	label: string;
	/** Accessible name when the label is a symbol. */
	name?: string;
	kind: 'digit' | 'op' | 'clear' | 'equals';
	/** Keyboard keys that press it. */
	keys: string[];
}

const pad: KeyDef[] = [
	{ key: 'AC', id: 'clear', label: 'AC', name: 'keys.clear', kind: 'clear', keys: ['Escape', 'Delete'] },
	{ key: 'CE', id: 'clear-entry', label: 'CE', name: 'keys.clearEntry', kind: 'clear', keys: ['Backspace'] },
	{ key: '/', id: 'divide', label: '÷', name: 'keys.divide', kind: 'op', keys: ['/'] },
	{ key: '*', id: 'multiply', label: '×', name: 'keys.multiply', kind: 'op', keys: ['*', 'x', 'X'] },
	{ key: '7', id: 'seven', label: '7', kind: 'digit', keys: ['7'] },
	{ key: '8', id: 'eight', label: '8', kind: 'digit', keys: ['8'] },
	{ key: '9', id: 'nine', label: '9', kind: 'digit', keys: ['9'] },
	{ key: '-', id: 'subtract', label: '−', name: 'keys.subtract', kind: 'op', keys: ['-'] },
	{ key: '4', id: 'four', label: '4', kind: 'digit', keys: ['4'] },
	{ key: '5', id: 'five', label: '5', kind: 'digit', keys: ['5'] },
	{ key: '6', id: 'six', label: '6', kind: 'digit', keys: ['6'] },
	{ key: '+', id: 'add', label: '+', name: 'keys.add', kind: 'op', keys: ['+'] },
	{ key: '1', id: 'one', label: '1', kind: 'digit', keys: ['1'] },
	{ key: '2', id: 'two', label: '2', kind: 'digit', keys: ['2'] },
	{ key: '3', id: 'three', label: '3', kind: 'digit', keys: ['3'] },
	{ key: '=', id: 'equals', label: '=', name: 'keys.equals', kind: 'equals', keys: ['=', 'Enter'] },
	{ key: '0', id: 'zero', label: '0', kind: 'digit', keys: ['0'] },
	{ key: '.', id: 'decimal', label: '.', name: 'keys.decimal', kind: 'digit', keys: ['.', ','] },
];

const RECEIPT_LINES = 12;

function useMedia(query: string): boolean {
	return useSyncExternalStore(
		cb => {
			const mq = window.matchMedia(query);
			mq.addEventListener('change', cb);
			return () => mq.removeEventListener('change', cb);
		},
		() => window.matchMedia(query).matches,
		() => false,
	);
}

interface Line {
	id: number;
	expression: string;
	result: string;
}

function Receipt({ lines, onClear }: { lines: Line[]; onClear: () => void }) {
	const { t } = useT(messages);
	const list = (
		<>
			{lines.length === 0 ? (
				<p className="calc-receipt__empty">{t('receipt.empty')}</p>
			) : (
				<div className="calc-receipt__feed">
					<ol className="calc-receipt__lines" key={lines[0].id}>
						{lines.map(line => (
							<li key={line.id}>
								<span className="calc-receipt__expr">{line.expression} =</span>
								<span className="calc-receipt__result">{line.result}</span>
							</li>
						))}
					</ol>
				</div>
			)}
			{lines.length > 0 && (
				<button type="button" className="calc-receipt__clear" onClick={onClear}>
					{t('receipt.tear')}
				</button>
			)}
		</>
	);
	return list;
}

/**
 * A compact ticket machine. freeCodeCamp's ids are kept: #display, #equals, #zero…#nine, #add,
 * #subtract, #multiply, #divide, #decimal and #clear.
 */
export default function Calculator() {
	const [state, setState] = useState<CalcState>(initial);
	const [lines, setLines] = useState<Line[]>([]);
	const [blink, setBlink] = useState(false);
	const [pressed, setPressed] = useState<string | null>(null);
	const nextId = useRef(1);
	const current = useRef(state);
	const compact = useMedia('(max-width: 760px)');
	const { play } = useSound();
	const { t, rich } = useT(messages);

	const hit = useCallback(
		(key: Key) => {
			const next = press(current.current, key);
			current.current = next;
			setState(next);
			if (next.printed) {
				const line = { id: nextId.current++, ...next.printed };
				setLines(ls => [line, ...ls].slice(0, RECEIPT_LINES));
			}
			if (key === '=') {
				play('chirp');
				setBlink(true);
				window.setTimeout(() => setBlink(false), 220);
			}
		},
		[play],
	);

	useEffect(() => {
		const onKey = (e: KeyboardEvent) => {
			if (e.metaKey || e.ctrlKey || e.altKey) return;
			const target = e.target as HTMLElement | null;
			if (target && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return;
			const def = pad.find(d => d.keys.includes(e.key));
			if (!def) return;
			// Enter on a focused button already presses that button.
			if (e.key === 'Enter' && target?.tagName === 'BUTTON') return;
			e.preventDefault();
			hit(def.key);
			setPressed(def.id);
			window.setTimeout(() => setPressed(p => (p === def.id ? null : p)), 110);
		};
		document.addEventListener('keydown', onKey);
		return () => document.removeEventListener('keydown', onKey);
	}, [hit]);

	const value = state.error ? t('error.divideByZero') : shown(state);
	const size = state.error ? 'error' : value.length > 13 ? 's' : value.length > 9 ? 'm' : 'l';

	return (
		<main className="calc">
			<div className="calc-bench">
				<div className="calc-machine" id="calculator">
					<Sprite art={blink ? tigerSmallBlink : tigerSmall} scale={3} className="calc-tiger" />
					<div className="calc-slot" aria-hidden="true" />
					<div className="calc-lcd">
						<div className="calc-expr" aria-hidden="true">
							{expression(state) || '\u00a0'}
						</div>
						<div id="display" className="calc-result" data-size={size} aria-live="polite" aria-atomic="true">
							{value}
						</div>
					</div>
					{state.error && (
						<p className="calc-hint" role="alert">
							{t('error.restart')}
						</p>
					)}
					<div className="calc-keys">
						{pad.map(def => (
							<button
								key={def.id}
								type="button"
								id={def.id}
								className="calc-key"
								data-kind={def.kind}
								data-pressed={pressed === def.id || undefined}
								aria-label={def.name && t(def.name as 'keys.clear')}
								onClick={() => hit(def.key)}
							>
								{def.label}
							</button>
						))}
					</div>
				</div>

				{compact ? (
					<details className="calc-receipt calc-receipt--folded">
						<summary>
							{t('receipt.title')} <span className="calc-receipt__count">({lines.length})</span>
						</summary>
						<Receipt lines={lines} onClear={() => setLines([])} />
					</details>
				) : (
					<section className="calc-receipt" aria-labelledby="calc-receipt-title">
						<h2 id="calc-receipt-title" className="calc-receipt__title">
							{t('receipt.title')}
						</h2>
						<Receipt lines={lines} onClear={() => setLines([])} />
					</section>
				)}
			</div>
			<p className="calc-help">{rich('help', { kbd: chunks => <kbd>{chunks}</kbd> })}</p>
		</main>
	);
}
