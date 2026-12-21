import { describe, expect, it } from 'vitest';
import { formatSales, platforms } from './src/data';

const luminance = (hex: string) => {
	const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
	const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
	return (x + 0.05) / (y + 0.05);
};

describe('treemap platforms', () => {
	it('has 18 distinct platform colours', () => {
		expect(new Set(platforms.map(p => p.fill)).size).toBe(18);
	});
	it('labels every tile colour at WCAG AA', () => {
		for (const p of platforms) expect(contrast(p.fill, p.text), p.id).toBeGreaterThanOrEqual(4.5);
	});
	it('prints sales as the source does', () => {
		expect(formatSales(22.7)).toBe('22.7');
		expect(formatSales(82.53)).toBe('82.53');
	});
});
