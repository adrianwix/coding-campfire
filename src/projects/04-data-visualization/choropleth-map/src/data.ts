import * as d3 from 'd3';
import type { GeometryCollection, Topology } from 'topojson-specification';

export interface Education {
	fips: number;
	state: string;
	area_name: string;
	bachelorsOrHigher: number;
}

export type UsTopology = Topology<{
	counties: GeometryCollection;
	states: GeometryCollection;
	nation: GeometryCollection;
}>;

/** freeCodeCamp's project data: county geometry already projected (Albers USA, Alaska and Hawaii inset). */
export const COUNTY_FILE =
	'https://raw.githubusercontent.com/no-stack-dub-sack/testable-projects-fcc/master/src/data/choropleth_map/counties.json';
export const EDUCATION_FILE =
	'https://raw.githubusercontent.com/no-stack-dub-sack/testable-projects-fcc/master/src/data/choropleth_map/for_user_education.json';
export const SOURCE_URL = 'https://www.ers.usda.gov/data-products/county-level-data-sets/download-data.aspx';

/** The topology's own coordinate space. */
export const MAP_WIDTH = 975;
export const MAP_HEIGHT = 610;

export interface Dataset {
	us: UsTopology;
	education: Education[];
	byFips: Map<number, Education>;
	/** Counties ordered from highest share to lowest, for ranks. */
	ranked: Education[];
	median: number;
}

let pending: Promise<Dataset> | null = null;

/** Loads both files once per visit; a failed load can be retried. */
export function loadDataset(): Promise<Dataset> {
	pending ??= Promise.all([d3.json<UsTopology>(COUNTY_FILE), d3.json<Education[]>(EDUCATION_FILE)])
		.then(([us, education]) => {
			if (!us || !education) throw new Error('Empty response');
			const ranked = [...education].sort((a, b) => b.bachelorsOrHigher - a.bachelorsOrHigher);
			return {
				us,
				education,
				byFips: new Map(education.map(e => [e.fips, e])),
				ranked,
				median: d3.median(education, e => e.bachelorsOrHigher) ?? 0,
			};
		})
		.catch(error => {
			pending = null;
			throw error;
		});
	return pending;
}

/**
 * Nine steps on round numbers. The data runs from 2.6 % to 75.1 % but most counties sit between 10 %
 * and 30 %, so the steps are narrow there and wide at the top, rather than nine equal slices.
 */
export const thresholds = [10, 15, 20, 25, 30, 40, 50, 60];
export const ramp = ['#FFF1C9', '#E4EFB4', '#C3E2A3', '#9DCF91', '#74B47F', '#4F9670', '#327862', '#205A4D', '#123D37'];
/** Text colour that passes AA on each step. */
export const rampText = ['#30192A', '#30192A', '#30192A', '#30192A', '#30192A', '#30192A', '#FFF3D6', '#FFF3D6', '#FFF3D6'];

export const color = d3.scaleThreshold<number, string>().domain(thresholds).range(ramp);

export function stepOf(value: number): number {
	return d3.bisectRight(thresholds, value);
}

export function stepLabel(i: number): string {
	if (i === 0) return `under ${thresholds[0]}%`;
	if (i === thresholds.length) return `${thresholds[i - 1]}% or more`;
	return `${thresholds[i - 1]}–${thresholds[i]}%`;
}

export const states: Record<string, string> = {
	AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut',
	DE: 'Delaware', DC: 'District of Columbia', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois',
	IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland',
	MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana',
	NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York',
	NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania',
	RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah',
	VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming',
};

export const formatPct = (v: number) => `${v.toFixed(1)}%`;
