/**
 * The rule that decided telephoneCheck()'s answer, as a key into the page's messages (rule.*). It walks the same checks in the same order
 * as the function (characters kept after dropping separators, the country code, then the parentheses),
 * so the explanation always agrees with the result; the result itself always comes from the function.
 */
export type RuleKey = 'withCode' | 'noCode' | 'question' | 'length' | 'code' | 'balanced' | 'areaDigits' | 'areaAfterCode' | 'areaFirst' | 'format';

export function rule(str: string, valid: boolean): RuleKey {
	const kept = str.split(/\W+/).join('');
	if (valid) return kept.length === 11 ? 'withCode' : 'noCode';
	if (/[?]/.test(str)) return 'question';
	if (kept.length !== 10 && kept.length !== 11) return 'length';
	if (kept.length === 11 && kept[0] !== '1') return 'code';
	const left = str.indexOf('(');
	const right = str.indexOf(')');
	if ((left === -1) !== (right === -1)) return 'balanced';
	if (left !== -1 && right !== left + 4) return 'areaDigits';
	if (left !== -1) return kept.length === 11 ? 'areaAfterCode' : 'areaFirst';
	return 'format';
}

/** The digits as the payphone's display reads them: grouped 1 555 555 5555, or dashes when empty. */
export function lcd(str: string): string {
	const digits = str.replace(/\D/g, '');
	if (!digits) return '--- --- ----';
	const body = digits.length === 11 ? digits.slice(1) : digits;
	const grouped = [body.slice(0, 3), body.slice(3, 6), body.slice(6)].filter(Boolean).join(' ');
	return digits.length === 11 ? `${digits[0]} ${grouped}` : grouped;
}
