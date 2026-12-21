import type { PixelArt } from '../../../../../site/art/palette';
import { gridArt } from '../../../../../site/art/dataUrl';

/** Puts a 1 px ink frame round a scene, the way a film frame sits in its strip. */
function framed(rows: string[]): PixelArt {
	const w = rows[0].length + 2;
	const edge = 'k'.repeat(w);
	return { rows: [edge, ...rows.map(r => `k${r}k`), edge] };
}

/**
 * The four 2018 demo clips as tiny film frames (16×12 inside a 1 px ink frame), drawn from the shared
 * palette so they read as the same world as the ticket icons.
 */
export const clipArt: Record<string, PixelArt> = {
	dunes: framed([
		'bbbbbbbbbbbbbbbb',
		'bbbbbbbbbbbyybbb',
		'bbbbbbbbbbyyyybb',
		'bbbbbbbbbbbyybbb',
		'bbbbbbbbbbbbbbbb',
		'bbbbbbyyybbbbbbb',
		'bbbbyyyyyyybbbbb',
		'bbyyyyYYyyyyyybb',
		'yyyyYYYYYYyyyyyy',
		'yyYYYYllYYYYYyyy',
		'YYYYllllllYYYYYY',
		'YllllllllllllYYY',
	]),
	istanbul: framed([
		'eeeeeeeeeeeeeeee',
		'eeeeeeeeeeeeeeee',
		'eeeKeeeeeeeeKeee',
		'eeeKeeeeeeeeKeee',
		'eeeKeeeKKeeeKeee',
		'eeeKeeKKKKeeKeee',
		'oooKoKKKKKKoKooo',
		'oooKKKKKKKKKKooo',
		'ooKKKKKKKKKKKKoo',
		'KKKKKKKKKKKKKKKK',
		'bbbbbbbbbbbbbbbb',
		'bBbbbbBbbbbBbbbb',
	]),
	coffee: framed([
		'PPPPPPPPPPPPPPPP',
		'PPPPPPpPPpPPPPPP',
		'PPPPPpPPpPPPPPPP',
		'PPPPPPpPPpPPPPPP',
		'PPPPkkkkkkkkPPPP',
		'PPPPkNNNNNNkkkPP',
		'PPPPkwwwwwwkPkPP',
		'PPPPkwwwwwwkkkPP',
		'PPPPkwwwwwwkPPPP',
		'PPkkkkkkkkkkkkPP',
		'nnnnnnnnnnnnnnnn',
		'NNNNNNNNNNNNNNNN',
	]),
	traffic: framed([
		'KKKKKKKKKKKKKKKK',
		'KsKKKKKssKKKKsKK',
		'KsyKKKKssKKKKssK',
		'KssKsKKsyKsKKssK',
		'KsyKsKKssKsKKysK',
		'KssKssKssKssKssK',
		'SSSSSSSSSSSSSSSS',
		'SSSSSSSSSSSSSSSS',
		'yrrrrSSSSSSBBBBy',
		'SkSSkSSSSSSkSSkS',
		'pSSSpSSSpSSSpSSS',
		'SSSSSSSSSSSSSSSS',
	]),
};

/** A 20×20 record for the jukebox: ink edge, grooves, an orange label and the spindle hole. */
export const record: PixelArt = gridArt(20, 20, (x, y) => {
	const d = Math.hypot(x - 9.5, y - 9.5);
	if (d > 9.6) return '.';
	if (d > 8.6) return 'k';
	if (d <= 1.2) return 'k';
	if (d <= 3.6) return x + y < 17 ? 'y' : 'o';
	if (d <= 4.4) return 'k';
	// grooves, with a highlight towards the top left
	if (Math.round(d) % 2 === 0) return x + y < 13 ? 'S' : 'K';
	return 'k';
});
