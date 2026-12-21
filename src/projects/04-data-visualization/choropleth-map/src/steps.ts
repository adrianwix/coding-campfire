import { pct, thresholds } from './data';

type Format = Parameters<typeof pct>[0];
interface Words {
	under: (max: string) => string;
	over: (min: string) => string;
}

/** The colour step's range in the page's language: "under 10%", "15–20%", "60% or more". */
export function stepName(words: Words, format: Format, i: number): string {
	if (i === 0) return words.under(pct(format, thresholds[0], 0));
	if (i === thresholds.length) return words.over(pct(format, thresholds[i - 1], 0));
	return `${format.number(thresholds[i - 1])}–${pct(format, thresholds[i], 0)}`;
}
