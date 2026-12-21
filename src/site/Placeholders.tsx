import type { Project } from './projects';
import { useDocumentTitle } from './useDocumentTitle';

const repo = 'https://github.com/adrianwix/coding-campfire/tree/main/';
const pageStyle = { maxWidth: 760, margin: '0 auto', padding: '2rem 1rem', font: '16px/1.5 system-ui, sans-serif' } as const;

/** The algorithm projects have no UI yet; list what they export. */
export function AlgorithmPlaceholder({ project }: { project: Project }) {
	useDocumentTitle(project.title);
	return (
		<main style={pageStyle}>
			<h1>{project.title}</h1>
			<p>No interface yet. Exported functions:</p>
			<ul>
				{project.functions?.map(fn => (
					<li key={fn}><code>{fn}</code></li>
				))}
			</ul>
			<p><a href={`${repo}${project.dir}/README.md`}>README</a></p>
		</main>
	);
}

/** The Express projects are Node servers; they are started from the repo root. */
export function ApiPlaceholder({ project }: { project: Project }) {
	useDocumentTitle(project.title);
	return (
		<main style={pageStyle}>
			<h1>{project.title}</h1>
			<p>This project is an Express server. Run it with:</p>
			<pre><code>npm run api -- {project.slug}</code></pre>
			<p>It then listens on <code>http://localhost:{project.port}</code>.</p>
			<p><a href={`${repo}${project.dir}/README.md`}>README</a></p>
		</main>
	);
}
