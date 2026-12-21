import { Component, Suspense, lazy, type ComponentType, type ReactNode } from 'react';
import type { FlowRequest, RequestFlowProps } from '../flow/types';
import { useT } from '../i18n';
import { backendMessages } from './i18n';

// The Request Flow is its own chunk, loaded once the page is on screen, so it never delays the console.
const modules = import.meta.glob<{ RequestFlow: ComponentType<RequestFlowProps> }>('../flow/RequestFlow.tsx');
const load = modules['../flow/RequestFlow.tsx'];
const RequestFlow = load ? lazy(() => load().then(m => ({ default: m.RequestFlow }))) : null;

/** If the diagram can't load (offline, a stale deploy), the page keeps working and shows the route as text. */
class FlowBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
	state = { failed: false };
	static getDerivedStateFromError() {
		return { failed: true };
	}
	render() {
		return this.state.failed ? this.props.fallback : this.props.children;
	}
}

/** "How this request travels": the shared Request Flow, pre-selected to this page's service. */
export function FlowSection({ service, request }: { service: string; request: FlowRequest }) {
	const { t, rich } = useT(backendMessages);
	const summary = (
		<p className="ps-be-flow__wait">
			{rich('flow.failed', {
				request: (
					<code>
						{request.method} {request.path}
					</code>
				),
			})}
		</p>
	);
	return (
		<section className="ps-be-section ps-be-flow" aria-labelledby="ps-be-flow-title">
			<h2 className="ps-be-section__title" id="ps-be-flow-title">
				{t('flow.title')}
			</h2>
			{RequestFlow ? (
				<FlowBoundary fallback={summary}>
					<Suspense fallback={<p className="ps-be-flow__wait">{t('flow.loading')}</p>}>
						<RequestFlow service={service} request={request} />
					</Suspense>
				</FlowBoundary>
			) : (
				summary
			)}
		</section>
	);
}
