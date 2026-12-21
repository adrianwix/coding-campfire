/**
 * The calculator's logic, as a pure reducer. It keeps the original's immediate-execution model (each
 * operator applies to the running result, left to right, like a pocket calculator), and adds what
 * freeCodeCamp's stories ask for: one decimal point per number, no leading zeros, the last of several
 * operators wins (a minus right after an operator is a negative sign), and an operator after "="
 * continues from the result.
 */

export type Op = '+' | '-' | '*' | '/';
export type Key = `${number}` | '.' | Op | '=' | 'AC' | 'CE';

export interface CalcState {
	/** Finished numbers and operators, alternating: ['12', '+', '3', '*']. */
	tokens: string[];
	/** The number being typed: '', '-', '0.', '42'. */
	entry: string;
	/** The last result, shown after "=" until the next key. */
	result: string | null;
	/** A recoverable error, e.g. dividing by zero; any key clears it. */
	error: string | null;
	/** The calculation just finished, for the receipt: "12 + 3 = 15". */
	printed: { expression: string; result: string } | null;
}

export const initial: CalcState = { tokens: [], entry: '', result: null, error: null, printed: null };

const OPS = ['+', '-', '*', '/'];
const MAX_DIGITS = 16;
export const symbols: Record<string, string> = { '+': '+', '-': '−', '*': '×', '/': '÷' };

/** Rounds away floating-point noise (0.1 + 0.2 → 0.3) while keeping 10+ decimal places. */
export function tidy(n: number): string {
	return String(parseFloat(n.toPrecision(12)));
}

function apply(acc: number, op: string, n: number): number {
	switch (op) {
		case '+':
			return acc + n;
		case '-':
			return acc - n;
		case '*':
			return acc * n;
		case '/':
			return acc / n;
		default:
			throw new Error(`Invalid operation ${op}`);
	}
}

export function pretty(tokens: string[]): string {
	return tokens.map(t => symbols[t] ?? t.replace(/^-/, '−')).join(' ');
}

export function press(state: CalcState, key: Key): CalcState {
	// An error stays on screen until the next key, which starts over from a clean state.
	const s: CalcState = state.error ? { ...initial } : { ...state, printed: null };
	if (state.error && (key === 'AC' || key === 'CE')) return { ...initial };

	if (key === 'AC') return { ...initial };
	if (key === 'CE') return { ...s, entry: '', result: null };

	if (/^\d$/.test(key)) {
		if (s.result !== null) return { ...initial, entry: key };
		const digits = s.entry.replace(/[-.]/g, '');
		if (digits.length >= MAX_DIGITS) return s;
		if (s.entry === '0') return { ...s, entry: key };
		if (s.entry === '-0') return { ...s, entry: `-${key}` };
		return { ...s, entry: s.entry + key };
	}

	if (key === '.') {
		if (s.result !== null) return { ...initial, entry: '0.' };
		if (s.entry.includes('.')) return s;
		if (s.entry === '' || s.entry === '-') return { ...s, entry: `${s.entry}0.` };
		return { ...s, entry: `${s.entry}.` };
	}

	if (OPS.includes(key)) {
		if (s.result !== null) return { ...s, tokens: [s.result, key], entry: '', result: null };
		if (s.entry === '' || s.entry === '-') {
			const last = s.tokens[s.tokens.length - 1];
			if (s.tokens.length === 0) {
				// Nothing typed yet: a minus starts a negative number; other operators work on 0.
				return key === '-' ? { ...s, entry: s.entry === '-' ? '' : '-' } : { ...s, tokens: ['0', key], entry: '' };
			}
			if (OPS.includes(last)) {
				if (key === '-' && s.entry === '') return { ...s, entry: '-' };
				return { ...s, tokens: [...s.tokens.slice(0, -1), key], entry: '' };
			}
		}
		return { ...s, tokens: [...s.tokens, s.entry.replace(/\.$/, ''), key], entry: '' };
	}

	// "="
	const parts = s.entry !== '' && s.entry !== '-' ? [...s.tokens, s.entry.replace(/\.$/, '')] : s.tokens.slice(0, -1);
	if (parts.length < 3) return s.entry ? { ...s, result: parts[0] ?? '0', tokens: [], entry: '' } : s;
	let acc = Number(parts[0]);
	for (let i = 1; i < parts.length; i += 2) {
		const n = Number(parts[i + 1]);
		if (parts[i] === '/' && n === 0) {
			return { ...initial, error: 'Can’t divide by zero' };
		}
		acc = apply(acc, parts[i], n);
	}
	const result = tidy(acc);
	return { ...initial, result, printed: { expression: pretty(parts), result } };
}

/** What #display shows: the number being typed, the last result, or 0. */
export function shown(state: CalcState): string {
	if (state.error) return state.error;
	if (state.result !== null) return state.result;
	if (state.entry) return state.entry;
	const last = state.tokens[state.tokens.length - 2];
	return last ?? '0';
}

/** The expression line above the result. */
export function expression(state: CalcState): string {
	if (state.printed) return `${state.printed.expression} =`;
	return pretty([...state.tokens, ...(state.entry ? [state.entry] : [])]);
}
