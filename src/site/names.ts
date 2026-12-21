import { useT } from './i18n';
import { siteMessages } from './site.i18n';

type Projects = typeof siteMessages.en.projects;
type Lines = typeof siteMessages.en.lines;

/** Project titles, short ticket names and line names in the current language. */
export function useNames() {
	const { tree } = useT(siteMessages);
	const projects = tree.projects as Record<string, { title: string; short: string } | undefined>;
	const lines = tree.lines as Record<string, string | undefined>;
	return {
		title: (slug: string) => projects[slug]?.title ?? slug,
		short: (slug: string) => projects[slug]?.short ?? slug,
		line: (id: string) => lines[id] ?? id,
	};
}

export type ProjectSlug = keyof Projects;
export type LineId = keyof Lines;
