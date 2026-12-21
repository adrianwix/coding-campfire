import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router';
import { Index } from './Index';
import { Shell } from './Shell';
import { NotFound } from './NotFound';
import { projects, type Project } from './projects';

function element(project: Project) {
	const Page = lazy(project.load);
	return <Page />;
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
							// Some projects have their own nested routes.
							path={project.nested ? `${project.slug}/*` : project.slug}
							element={<Suspense fallback={<p>Loading…</p>}>{element(project)}</Suspense>}
						/>
					))}
					<Route path="*" element={<NotFound />} />
				</Route>
			</Routes>
		</BrowserRouter>
	);
}
