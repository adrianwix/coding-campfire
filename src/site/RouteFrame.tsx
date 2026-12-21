import { Component, Suspense, use, useEffect, useState, type ComponentType, type ReactNode } from 'react';
import { stopBySlug } from './catalog';
import { forgetProject, loadProject } from './prefetch';
import { useT, type Translator } from './i18n';
import { siteMessages } from './site.i18n';
import { Sprite } from './art/Sprite';
import { miniTrain } from './art/ui';
import './styles/route.css';

/** What the wait and error messages call a route: the ticket number and title, or the page's title. */
function routeName(slug: string, fallback: 'route.theProject' | 'route.thisProject', tr: Translator<typeof siteMessages.en>): string {
	const names = tr.tree.projects as Record<string, { title: string } | undefined>;
	const stop = stopBySlug.get(slug);
	const title = names[slug]?.title;
	if (stop && title) return `${stop.number} ${title}`;
	return title ?? tr.t(fallback);
}

/** Renders a project's lazy page; suspends only while its chunk is still on its way. */
function ProjectPage({ slug }: { slug: string }) {
	const Page = use(loadProject(slug)! as Promise<{ default: ComponentType }>).default;
	return <Page />;
}

/**
 * The content area while a route chunk loads. The header and project bar are already on screen; this
 * keeps the content's height so nothing jumps, shows nothing for the first 300 ms (warm loads never
 * flash), then a small train running along a track.
 */
export function RouteLoading({ slug }: { slug: string }) {
	const [late, setLate] = useState(false);
	const tr = useT(siteMessages);
	useEffect(() => {
		const id = window.setTimeout(() => setLate(true), 300);
		return () => window.clearTimeout(id);
	}, []);
	return (
		<div className="ps-route-wait" aria-busy="true">
			<div className="ps-route-wait__inner" role="status" data-late={late || undefined}>
				{late && (
					<>
						<div className="ps-route-wait__track" aria-hidden="true">
							<Sprite art={miniTrain} scale={3} className="ps-route-wait__train" />
						</div>
						<p>{tr.t('route.loading', { name: routeName(slug, 'route.theProject', tr) })}</p>
					</>
				)}
			</div>
		</div>
	);
}

interface BoundaryProps {
	slug: string;
	children: ReactNode;
}
interface BoundaryState {
	error: unknown;
	attempts: number;
}

/** Catches a failed chunk load (offline, or a deploy replaced the files) and offers Retry. */
class RouteErrorBoundary extends Component<BoundaryProps, BoundaryState> {
	state: BoundaryState = { error: null, attempts: 0 };

	static getDerivedStateFromError(error: unknown): Partial<BoundaryState> {
		return { error };
	}

	retry = () => {
		// After a failed retry the browser may keep refusing the same module; a reload starts clean.
		if (this.state.attempts >= 1) {
			window.location.reload();
			return;
		}
		forgetProject(this.props.slug);
		this.setState(s => ({ error: null, attempts: s.attempts + 1 }));
	};

	render() {
		if (!this.state.error) return this.props.children;
		return <RouteError slug={this.props.slug} again={this.state.attempts >= 1} retry={this.retry} />;
	}
}

function RouteError({ slug, again, retry }: { slug: string; again: boolean; retry: () => void }) {
	const tr = useT(siteMessages);
	const { t } = tr;
	return (
		<div className="ps-route-wait">
			<div className="ps-route-error" role="alert">
				<h2>{t('route.failedTitle')}</h2>
				<p>{t('route.failed', { name: routeName(slug, 'route.thisProject', tr) })}</p>
				<button type="button" className="ps-route-error__retry" onClick={retry}>
					{again ? t('route.reload') : t('route.retry')}
				</button>
			</div>
		</div>
	);
}

/** One project's content area: error boundary, then a Suspense boundary with the in-world wait. */
export function ProjectRoute({ slug }: { slug: string }) {
	return (
		<RouteErrorBoundary slug={slug}>
			<Suspense fallback={<RouteLoading slug={slug} />}>
				<ProjectPage slug={slug} />
			</Suspense>
		</RouteErrorBoundary>
	);
}
