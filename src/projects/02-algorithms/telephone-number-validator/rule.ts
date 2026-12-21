/**
 * The rule that decided telephoneCheck()'s answer, in words. It walks the same checks in the same order
 * as the function (characters kept after dropping separators, the country code, then the parentheses),
 * so the explanation always agrees with the result; the result itself always comes from the function.
 */
export function rule(str: string, valid: boolean): string {
	const kept = str.split(/\W+/).join('');
	if (valid) return kept.length === 11 ? 'Country code 1, then 10 digits' : '10 digits, no country code';
	if (/[?]/.test(str)) return 'Question marks aren’t allowed';
	if (kept.length !== 10 && kept.length !== 11) return 'A US number has 10 digits after the country code';
	if (kept.length === 11 && kept[0] !== '1') return 'The country code must be 1';
	const left = str.indexOf('(');
	const right = str.indexOf(')');
	if ((left === -1) !== (right === -1)) return 'Parentheses must be balanced';
	if (left !== -1 && right !== left + 4) return 'Parentheses must hold exactly the 3-digit area code';
	if (left !== -1) return kept.length === 11 ? 'The area code in parentheses must come right after the country code' : 'The area code in parentheses must come first';
	return 'It doesn’t match a US number format';
}

/** The digits as the payphone's display reads them: grouped 1 555 555 5555, or dashes when empty. */
export function lcd(str: string): string {
	const digits = str.replace(/\D/g, '');
	if (!digits) return '--- --- ----';
	const body = digits.length === 11 ? digits.slice(1) : digits;
	const grouped = [body.slice(0, 3), body.slice(3, 6), body.slice(6)].filter(Boolean).join(' ');
	return digits.length === 11 ? `${digits[0]} ${grouped}` : grouped;
}
