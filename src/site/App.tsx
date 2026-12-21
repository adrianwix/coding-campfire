import { BrowserRouter, Route, Routes } from 'react-router';
import { Index } from './Index';
import { Shell } from './Shell';
import { AlgorithmPlaceholder, ApiPlaceholder } from './Placeholders';
import { NotFound } from './NotFound';
import { projects, type Project } from './projects';
import { ProjectRoute } from './RouteFrame';

function element(project: Project) {
	if (project.kind === 'algorithm') return <AlgorithmPlaceholder project={project} />;
	if (project.kind === 'api') return <ApiPlaceholder project={project} />;
	// Lazy pages share prefetch's one load per project; the header and project bar stay on screen.
	return <ProjectRoute slug={project.slug} />;
}

export function App() {
	return (
		<BrowserRouter basename={import.meta.env.BASE_URL}>
			<Routes>
				<Route element={<Shell />}>
					<Route index element={<Index />} />
					{projects.map(project => (
						<Route
							key={project.slug}
							// The hackathon app has its own nested routes.
							path={project.kind === 'hackathon' ? `${project.slug}/*` : project.slug}
							element={element(project)}
						/>
					))}
					<Route path="*" element={<NotFound />} />
				</Route>
			</Routes>
		</BrowserRouter>
	);
}
