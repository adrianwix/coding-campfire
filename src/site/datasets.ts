/**
 * The charts' datasets (copies in public/data/) and the one cache they are fetched through, so a prefetch on hover and
 * the chart's own load share a single request. A failed fetch is dropped from the cache, so Retry
 * really retries.
 */

/**
 * Where each dataset was copied from (see public/data/README.md): kept for attribution links only. The
 * site never loads these.
 */
export const DATASET_SOURCES = {
	gdp: 'https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/GDP-data.json',
	cyclists: 'https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/cyclist-data.json',
	temperature: 'https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/global-temperature.json',
	counties:
		'https://raw.githubusercontent.com/no-stack-dub-sack/testable-projects-fcc/master/src/data/choropleth_map/counties.json',
	education:
		'https://raw.githubusercontent.com/no-stack-dub-sack/testable-projects-fcc/master/src/data/choropleth_map/for_user_education.json',
	// The original cdn.rawgit.com URL (a80ce8f9 of testable-projects-fcc) is dead; same commit on raw.githubusercontent.com.
	videoGames:
		'https://raw.githubusercontent.com/freeCodeCamp/testable-projects-fcc/a80ce8f9/src/data/tree_map/video-game-sales-data.json',
} as const;

/** The repo's copies in public/data/, served by the site itself under its base path. */
const local = (file: string) => `${import.meta.env.BASE_URL}data/${file}`;

export const DATASETS = {
	gdp: local('gdp.json'),
	cyclists: local('cyclists.json'),
	temperature: local('global-temperature.json'),
	counties: local('counties.json'),
	education: local('education.json'),
	videoGames: local('video-game-sales.json'),
} as const satisfies Record<keyof typeof DATASET_SOURCES, string>;

/** Which datasets each chart route needs. */
export const datasetsBySlug: Record<string, readonly string[]> = {
	'bar-chart': [DATASETS.gdp],
	'scatterplot-graph': [DATASETS.cyclists],
	'heat-map': [DATASETS.temperature],
	'choropleth-map': [DATASETS.counties, DATASETS.education],
	'treemap-diagram': [DATASETS.videoGames],
};

const cache = new Map<string, Promise<unknown>>();

export function fetchJson<T>(url: string): Promise<T> {
	let pending = cache.get(url);
	if (!pending) {
		pending = fetch(url).then(response => {
			if (!response.ok) throw new Error(`${response.status} ${response.statusText} for ${url}`);
			return response.json();
		});
		cache.set(url, pending);
		pending.catch(() => cache.delete(url));
	}
	return pending as Promise<T>;
}

/** Test hook. */
export function clearDatasetCache(): void {
	cache.clear();
}
