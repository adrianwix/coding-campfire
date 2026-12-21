import { Link } from 'react-router';
import { sections } from './projects';
import { useDocumentTitle } from './useDocumentTitle';

export function Index() {
	useDocumentTitle('coding-campfire');
	return (
		<main style={{ maxWidth: 760, margin: '0 auto', padding: '2rem 1rem', font: '16px/1.5 system-ui, sans-serif' }}>
			<h1>freeCodeCamp projects</h1>
			<p>My certification projects from the 2018–2019 curriculum, in one app.</p>
			{sections.map(section => (
				<section key={section.id} id={section.id}>
					<h2>{section.title}</h2>
					<ul>
						{section.projects.map(project => (
							<li key={project.slug}>
								<Link to={`/${project.slug}`}>{project.title}</Link>
							</li>
						))}
					</ul>
				</section>
			))}
		</main>
	);
}
