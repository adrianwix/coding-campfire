import { BrowserRouter, Outlet, Route, Routes, useParams } from 'react-router';
import { Index } from './Index';
import { Shell } from './Shell';
import { NotFound } from './NotFound';
import { projects, type Project } from './projects';
import { ProjectRoute } from './RouteFrame';
import { LocaleProvider, defaultLocale, isLocale } from './i18n';

function element(project: Project) {
	// Lazy pages share prefetch's one load per project; the header and project bar stay on screen.
	return <ProjectRoute slug={project.slug} />;
}

/**
 * The optional language segment: `/drum-machine` (English) and `/es/drum-machine` match the same routes,
 * so switching language keeps the page mounted. Any other first segment is not a page.
 */
function LocaleSegment() {
	const { lang } = useParams();
	if (lang !== undefined && (!isLocale(lang) || lang === defaultLocale)) return <NotFound />;
	return <Outlet />;
}

export function App() {
	return (
		<BrowserRouter basename={import.meta.env.BASE_URL}>
			<LocaleProvider>
				<Routes>
					<Route element={<Shell />}>
						<Route path=":lang?" element={<LocaleSegment />}>
							<Route index element={<Index />} />
							{projects.map(project => (
								<Route
									key={project.slug}
									// Some projects have their own nested routes.
									path={project.nested ? `${project.slug}/*` : project.slug}
									element={element(project)}
								/>
							))}
							<Route path="thank-you" element={<ProjectRoute slug="thank-you" />} />
							<Route path="*" element={<NotFound />} />
						</Route>
					</Route>
				</Routes>
			</LocaleProvider>
		</BrowserRouter>
	);
}
